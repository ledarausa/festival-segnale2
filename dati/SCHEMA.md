# Schema dati — Segnale

## 1. Entità
* **Evento**
* **Sede**

## 2. Campi di ciascuna entità

### Evento (`dati/eventi.json`)
* `id` (`number`) — Esempio: `1`
* `titolo` (`string`) — Esempio: `"Lettere in movimento"`
* `data` (`string`, formato ISO `YYYY-MM-DD`) — Esempio: `"2026-06-12"`
* `orario` (`string`, formato `HH:MM`) — Esempio: `"10:00"`
* `categoria` (`string`) — Esempio: `"Incontro"`
* `descrizione` (`string`) — Esempio: `"Come cambia un messaggio quando cambiano le lettere? Un incontro su tipografia, ritmo e comunicazione visiva."`
* `immagine` (`string`, percorso file) — Esempio: `"assets/lettere-in-movimento.svg"`
* `immagine_alt` (`string`) — Esempio: `"Lettere geometriche disposte su una griglia"`
* `sede_id` (`number`, riferimento a `Sede.id`) — Esempio: `1`

### Sede (`dati/sedi.json`)
* `id` (`number`) — Esempio: `1`
* `nome` (`string`) — Esempio: `"Officina Nord — Sede centrale"`
* `indirizzo` (`string`) — Esempio: `"Corso Duca degli Abruzzi 24, Torino"`

## 3. Chiave primaria
* Per **Evento** e **Sede**, la chiave primaria è `id`: un valore numerico univoco all'interno della propria entità e stabile nel tempo.

## 4. Relazione
* Relazione **uno-a-molti (1:N)**: una **Sede** può ospitare più **Eventi**; ogni **Evento** si svolge in una **Sede**.
* Il campo `Evento.sede_id` funge da chiave esterna e fa riferimento a `Sede.id`.

## 5. Quantità
* **6 eventi** in `dati/eventi.json`.
* **3 sedi** in `dati/sedi.json`.

## 6. Aggiornamento dei dati
* I dati vengono aggiornati modificando direttamente i file JSON (`dati/eventi.json` e `dati/sedi.json`) nella repository e pubblicando le modifiche.

## 7. Che cosa mostra la pagina
* La pagina del programma legge i dati da `dati/eventi.json` e `dati/sedi.json` e mostra le schede degli eventi con titolo, data, orario, categoria, descrizione, immagine (con testo alternativo) e il nome della sede associata tramite `sede_id`.

---

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita
    SEDE {
        number id PK
        string nome
        string indirizzo
    }
    EVENTO {
        number id PK
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        number sede_id FK
    }
```