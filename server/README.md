# MoveMate Backend

---

## COSE UTILI (da vedere)

* Generazione Dati Automatica (`Faker.js` usato nello script di seed per generari, per esempio, nomi luighi e date realistiche) -> Invece di inserire eventi a mano nel DB, si può usare uno script che ne genera 20 o 50 in un secondo, con nomi, date e luoghi realistici tramite la libreria `@faker-js/faker`.
Quindi il riempimento dati avviene tramite mock (sarà un comando come `npm run seed`).

* Usare URL che generano immagini mock a caso.
    * Per gli Avatar: https://ui-avatars.com/api/?name=Mario+Rossi (Genera l'icona con le iniziali).
    * Per gli Eventi: https://picsum.photos/seed/{seed}/200/300 (Genera foto reali a caso).

* Usare day.js

---


## Tecnologie
- **Node.js + Express.js**
- **SQLite** (file: `movemate.db`)


Il server gira su `http://localhost:3000`

## Database

### 1. Tabella `events`
Gestisce gli eventi suggeriti, passati e futuri.

| Campo             | Tipo      | Descrizione                       |
| :---              | :---      | :---                              |
| `id`              | INTEGER   | Chiave primaria (Auto-increment)  |
| `title`           | TEXT      | Nome dell'evento                  |
| `description`     | TEXT      | Descrizione estesa                |   
| `typology`        | TEXT      | Categoria per filtri              |
| `date`            | TEXT      | Data e ora in formato ISO         |    
| `locationName`    | TEXT      | Indirizzo leggibile               |
| `latitude`        | REAL      | Coordinata per i pin sulla Mappa  |
| `longitude`       | REAL      | Coordinata per i pin sulla Mappa  |
| `organizerId`     | TEXT      | ID o Nome di chi organizza        |
| `maxParticipants` | INTEGER   | Numero massimo partecipanti       |

---

### 2. Tabella `checkins`
Salva i dati del "Daily Check-in" per tracciare l'umore dell'utente nel tempo.

| Campo     | Tipo      | Descrizione                           |
| :---      | :---      | :---                                  |
| `id`      | INTEGER   | Chiave primaria                       |
| `userId`  | TEXT      | Identificativo dell'utente            |
| `mood`    | TEXT      | Valori: SAD, HAPPY, TIRED, INSPIRED   |
| `energy`  | TEXT      | Valori: HIGH, MODERATE, LOW, DRAINED  |
| `date`    | TEXT      | Data del check-in (Timestamp ISO)     |

---

### 3. Tabella `messages`
Gestisce lo storico della chat per ogni specifico evento.

| Campo         | Tipo      | Descrizione                                   |
| :---          | :---      | :---                                          |
| `id`          | INTEGER   | Chiave primaria                               |
| `eventId`     | INTEGER   | Foreign Key (collega il messaggio all'evento) |
| `userId`      | TEXT      | Chi ha inviato il messaggio                   |
| `userName`    | TEXT      | Nome visualizzato                             |
| `text`        | TEXT      | Contenuto del messaggio                       |
| `createdAt`   | TEXT      | Orario di invio                               |

---

### 4. Tabella `reviews` (Opzionale)
Per le recensioni degli organizzatori dopo un evento passato.

| Campo     | Tipo      | Descrizione                           |
| :---      | :---      | :---                                  |
| `id`      | INTEGER   | Chiave primaria                       |
| `eventId` | INTEGER   | Evento a cui si riferisce la review   |
| `rating`  | REAL      | Numero di stelle (1-5)                |
| `comment` | TEXT      | Testo della recensione (opzionale)    |


## API Endpoints (REST)

Tutte le risposte sono in formato JSON.

### Eventi

* **Ottieni tutti gli eventi**
    Usato per popolare la Home, la Mappa e il Calendario.
    * **GET** `/api/events`
    * **Risposta:**
        ```json
        [
          {
            "id": 1,
            "title": "Sunrise Yoga",
            "date": "2025-10-20T07:00:00.000Z",
            "latitude": 40.785,
            "longitude": -73.968,
            "typology": "nature"
          }
        ]
        ```

* **Crea un nuovo evento**
    Usato nella schermata "Plan an Event".
    * **POST** `/api/events`
    * **Body:**
        ```json
        {
          "title": "Partita Calcetto",
          "description": "5 vs 5",
          "typology": "leisure",
          "date": "2025-11-10T19:00:00.000Z",
          "locationName": "Campo Sportivo",
          "latitude": 45.4642,
          "longitude": 9.1900,
          "organizerId": "user_123",
          "maxParticipants": 10
        }
        ```

### Daily Check-in

* **Invia umore ed energia**
    Usato nella schermata "Daily Check-in". Dopo il salvataggio, restituisce automaticamente i "Suggested Events".
    * **POST** `/api/checkin`
    * **Body:**
        ```json
        {
          "userId": "u1",
          "mood": "HAPPY",
          "energy": "HIGH"
        }
        ```
    * **Risposta:**
        ```json
        {
          "message": "Check-in salvato",
          "suggestedEvents": [ ... array di eventi ... ]
        }
        ```

### Chat (Storico)

* **Ottieni messaggi precedenti**
    Da chiamare all'apertura della Chat di uno specifico evento.
    * **GET** `/api/chat/:eventId`
    * **Esempio:** `/api/chat/1`

### Recensioni

* **Invia recensione**
    Usato nel popup per valutare l'organizzatore. Supporta voti decimali.
    * **POST** `/api/reviews`
    * **Body:**
        ```json
        {
          "eventId": 1,
          "reviewerId": "u1",
          "rating": 4.5,
          "comment": "Organizzazione top!"
        }
        ```

---

## Socket.io (Real-time Chat)

Il client deve connettersi al server socket e ascoltare i seguenti eventi.

* **Join Event**
    L'utente entra nella stanza specifica dell'evento per ricevere i messaggi di quella chat.
    ```javascript
    socket.emit('join_event', eventId);
    ```

* **Send Message**
    L'utente invia un messaggio alla chat.
    ```javascript
    socket.emit('send_message', {
      eventId: 1,
      userId: "u1",
      userName: "Mario",
      text: "Ciao a tutti!"
    });
    ```

* **Receive Message**
    Il client deve rimanere in ascolto su questo evento per mostrare i messaggi in arrivo dagli altri utenti.
    * **Nome evento:** `receive_message`
    * **Dati ricevuti:** Oggetto messaggio completo (con timestamp).