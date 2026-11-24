document.addEventListener('DOMContentLoaded', () => {
  const contenitoreEventi = document.getElementById('lista-eventi');
  const messaggioStato = document.getElementById('stato-programma');

  // Formatta la data ISO (es. "2026-06-12") in testo leggibile (es. "Venerdì 12 giugno")
  function formattaDataItaliana(dataString) {
    const data = new Date(dataString + 'T00:00:00');
    if (isNaN(data.getTime())) return dataString;

    const opzioni = { weekday: 'long', day: 'numeric', month: 'long' };
    const formattata = data.toLocaleDateString('it-IT', opzioni);
    return formattata.charAt(0).toUpperCase() + formattata.slice(1);
  }

  async function caricaProgramma() {
    try {
      // Scarica entrambi i file JSON in parallelo
      const [rispostaEventi, rispostaSedi] = await Promise.all([
        fetch('dati/eventi.json'),
        fetch('dati/sedi.json')
      ]);

      // Controlla che entrambi i file siano stati trovati e letti senza errori HTTP
      if (!rispostaEventi.ok || !rispostaSedi.ok) {
        throw new Error('Impossibile leggere uno o entrambi i file JSON.');
      }

      const eventi = await rispostaEventi.json();
      const sedi = await rispostaSedi.json();

      // Crea una mappa delle sedi per associare rapidamente sede_id al nome
      const mappaSedi = {};
      sedi.forEach(sede => {
        mappaSedi[sede.id] = sede.nome;
      });

      // Gestione lista vuota
      if (!Array.isArray(eventi) || eventi.length === 0) {
        messaggioStato.textContent = 'Al momento non ci sono eventi in programma.';
        return;
      }

      // Nasconde il messaggio di caricamento
      messaggioStato.style.display = 'none';

      // Costruisce una card HTML per ciascun evento
      eventi.forEach(evento => {
        const articolo = document.createElement('article');
        articolo.className = 'event-card';

        // Cerca il nome della sede; se sede_id non corrisponde, usa il fallback
        const nomeSede = mappaSedi[evento.sede_id] || 'Sede da definire';
        const dataLeggibile = formattaDataItaliana(evento.data);

        // Creazione sicura degli elementi DOM
        const img = document.createElement('img');
        img.src = evento.immagine;
        img.alt = evento.immagine_alt || '';
        img.width = 900;
        img.height = 600;

        const corpo = document.createElement('div');
        corpo.className = 'event-body';

        const meta = document.createElement('p');
        meta.className = 'event-meta';
        meta.textContent = `${dataLeggibile} · ${evento.orario} · ${evento.categoria}`;

        const titolo = document.createElement('h3');
        titolo.textContent = evento.titolo;

        const descrizione = document.createElement('p');
        descrizione.textContent = evento.descrizione;

        const luogo = document.createElement('p');
        luogo.className = 'event-place';
        const etichettaSede = document.createElement('strong');
        etichettaSede.textContent = 'Sede: ';
        luogo.appendChild(etichettaSede);
        luogo.appendChild(document.createTextNode(nomeSede));

        corpo.appendChild(meta);
        corpo.appendChild(titolo);
        corpo.appendChild(descrizione);
        corpo.appendChild(luogo);

        articolo.appendChild(img);
        articolo.appendChild(corpo);
        contenitoreEventi.appendChild(articolo);
      });

    } catch (errore) {
      console.error('Errore nel caricamento del programma:', errore);
      messaggioStato.textContent = 'Si è verificato un errore nel caricamento dei dati del programma. Riprova più tardi.';
    }
  }

  caricaProgramma();
});