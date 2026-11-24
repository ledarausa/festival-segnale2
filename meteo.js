document.addEventListener('DOMContentLoaded', () => {
  const statoMeteo = document.getElementById('stato-meteo');
  const boxDati = document.getElementById('dati-meteo');
  const valoriMeteo = document.getElementById('meteo-valori');
  const aggiornamentoMeteo = document.getElementById('meteo-aggiornamento');
  const gifMeteo = document.getElementById('meteo-gif');
  const btnInterattivo = document.getElementById('btn-meteo-interattivo');

  if (!statoMeteo || !boxDati || !valoriMeteo || !aggiornamentoMeteo) {
    return;
  }

  const urlMeteo =
    'https://api.open-meteo.com/v1/forecast?latitude=45.0703&longitude=7.6869&current=temperature_2m,wind_speed_10m&timezone=Europe%2FRome';

  let inPausaVisiva = false;
  if (btnInterattivo && gifMeteo) {
    const toggleStatoVisivo = () => {
      inPausaVisiva = !inPausaVisiva;
      gifMeteo.classList.toggle('is-dimmed', inPausaVisiva);
      btnInterattivo.textContent = inPausaVisiva
        ? 'Riprendi evidenza'
        : 'Clicca per mettere in pausa';
    };

    btnInterattivo.addEventListener('click', toggleStatoVisivo);
    gifMeteo.style.cursor = 'pointer';
    gifMeteo.addEventListener('click', toggleStatoVisivo);
  }

  function formattaOraDato(isoString) {
    if (!isoString) return 'N/D';
    const pulita = isoString.replace('T', ' ');
    const parti = pulita.split(' ');
    if (parti.length === 2) {
      return `${parti[0]} alle ${parti[1]}`;
    }
    return pulita;
  }

  async function caricaMeteo() {
    try {
      const risposta = await fetch(urlMeteo);
      if (!risposta.ok) {
        throw new Error(`Errore HTTP ${risposta.status}`);
      }

      const dati = await risposta.json();
      const corrente = dati && dati.current;

      if (
        !corrente ||
        typeof corrente.temperature_2m !== 'number' ||
        typeof corrente.wind_speed_10m !== 'number'
      ) {
        throw new Error('Dati meteo incompleti');
      }

      const unitaTemp = (dati.current_units && dati.current_units.temperature_2m) || '°C';
      const unitaVento = (dati.current_units && dati.current_units.wind_speed_10m) || 'km/h';
      const oraFormattata = formattaOraDato(corrente.time);

      valoriMeteo.textContent = `Temperatura: ${corrente.temperature_2m} ${unitaTemp} · Vento: ${corrente.wind_speed_10m} ${unitaVento}`;
      aggiornamentoMeteo.textContent = `Ora del dato: ${oraFormattata} (meteo di oggi, non previsione per il festival).`;

      statoMeteo.hidden = true;
      boxDati.hidden = false;
    } catch (errore) {
      console.error('Errore caricamento meteo:', errore);
      boxDati.hidden = true;
      statoMeteo.hidden = false;
      statoMeteo.textContent =
        'Al momento non è possibile leggere i dati meteo in tempo reale. Il resto della pagina resta disponibile.';
    }
  }

  caricaMeteo();
});