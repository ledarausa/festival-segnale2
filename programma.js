document.addEventListener('DOMContentLoaded', () => {
  const contenitoreEventi = document.getElementById('lista-eventi');
  const messaggioStato = document.getElementById('stato-programma');

  // Indirizzi CSV pubblicati dal foglio Google "Segnale — dati"
  const URL_CSV_1 = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSCe0hoRwCYygXyPSvtF8JyeF5gmwLsAc9neKDkZfKoSZ7PyyuS3rM6y39Kyb5EgC17u7u2tBQFS7Mg/pub?gid=1667648792&single=true&output=csv';
  const URL_CSV_2 = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSCe0hoRwCYygXyPSvtF8JyeF5gmwLsAc9neKDkZfKoSZ7PyyuS3rM6y39Kyb5EgC17u7u2tBQFS7Mg/pub?gid=785213146&single=true&output=csv';

  // Scarica e analizza un CSV remoto con Papa Parse restituendo una Promise
  function caricaCSV(url) {
    return new Promise((resolve, reject) => {
      Papa.parse(url, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (risultati) => {
          if (risultati.errors && risultati.errors.length > 0 && risultati.data.length === 0) {
            reject(new Error('Errore nel parsing del file CSV.'));
            return;
          }
          resolve(risultati.data);
        },
        error: (errore) => {
          reject(errore);
        }
      });
    });
  }

  // Formatta la data ISO (es. "2026-06-12") in testo leggibile (es. "Venerdì 12 giugno")
  function formattaDataItaliana(dataString) {
    if (!dataString) return '';
    const data = new Date(String(dataString).trim() + 'T00:00:00');
    if (isNaN(data.getTime())) return String(dataString).trim();

    const opzioni = { weekday: 'long', day: 'numeric', month: 'long' };
    const formattata = data.toLocaleDateString('it-IT', opzioni);
    return formattata.charAt(0).toUpperCase() + formattata.slice(1);
  }

  async function caricaProgramma() {
    try {
      // Scarica entrambi i fogli CSV in parallelo
      const [datiPrimoFoglio, datiSecondoFoglio] = await Promise.all([
        caricaCSV(URL_CSV_1),
        caricaCSV(URL_CSV_2)
      ]);

      // Identifica automaticamente quale scheda contiene gli eventi ("titolo")
      // e quale contiene le sedi ("nome" o "indirizzo")
      let eventi = [];
      let sedi = [];

      if (datiPrimoFoglio.length > 0 && 'titolo' in datiPrimoFoglio[0]) {
        eventi = datiPrimoFoglio;
        sedi = datiSecondoFoglio;
      } else {
        eventi = datiSecondoFoglio;
        sedi = datiPrimoFoglio;
      }

      // Filtra eventuali righe completamente vuote
      eventi = eventi.filter(riga =>
        Object.values(riga).some(valore => String(valore ?? '').trim() !== '')
      );
      sedi = sedi.filter(riga =>
        Object.values(riga).some(valore => String(valore ?? '').trim() !== '')
      );

      // Crea una mappa delle sedi trattando id come testo
      const mappaSedi = {};
      sedi.forEach(sede => {
        const idSede = String(sede.id ?? '').trim();
        if (idSede) {
          mappaSedi[idSede] = String(sede.nome ?? '').trim();
        }
      });

      // Gestione lista vuota
      if (!Array.isArray(eventi) || eventi.length === 0) {
        messaggioStato.style.display = '';
        messaggioStato.textContent = 'Al momento non ci sono eventi in programma.';
        return;
      }

      // Nasconde il messaggio di caricamento e svuota eventuali card precedenti
      messaggioStato.style.display = 'none';
      contenitoreEventi.innerHTML = '';

      // Costruisce una card HTML per ciascun evento
      eventi.forEach(evento => {
        const articolo = document.createElement('article');
        articolo.className = 'event-card';

        // Cerca il nome della sede trattando sede_id come testo; fallback se non corrisponde
        const sedeId = String(evento.sede_id ?? '').trim();
        const nomeSede = mappaSedi[sedeId] || 'Sede da definire';
        const dataLeggibile = formattaDataItaliana(evento.data);

        // Creazione sicura degli elementi DOM
        const img = document.createElement('img');
        img.src = String(evento.immagine ?? '').trim();
        img.alt = String(evento.immagine_alt ?? evento.alt ?? '').trim();
        img.width = 900;
        img.height = 600;

        const corpo = document.createElement('div');
        corpo.className = 'event-body';

        const meta = document.createElement('p');
        meta.className = 'event-meta';
        const partiMeta = [
          dataLeggibile,
          String(evento.orario ?? '').trim(),
          String(evento.categoria ?? '').trim()
        ].filter(Boolean);
        meta.textContent = partiMeta.join(' · ');

        const titolo = document.createElement('h3');
        titolo.textContent = String(evento.titolo ?? '').trim();

        const descrizione = document.createElement('p');
        descrizione.textContent = String(evento.descrizione ?? '').trim();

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
      messaggioStato.style.display = '';
      messaggioStato.textContent = 'Si è verificato un errore nel caricamento dei dati del programma. Riprova più tardi.';
    }
  }

  caricaProgramma();
});