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

---

## Struttura Database (Entities & Relazioni)

**Entità principali:**

| Entità            | Descrizione breve                        | Relazioni principali                                |
| :---              | :---                                     | :---                                                |
| **users**         | Utenti (Organizzatori e Partecipanti)    | 1:N con events, reviews, messages                   |
| **events**        | Eventi (passati, futuri, suggeriti)      | 1:N con messages, 1:N con reviews, 1:N participants |
| **participants**  | Tabella pivot per le adesioni            | N:M tra users ed events (Composite Key)             |
| **checkins**      | Check-in giornalieri utenti              | N:1 con users (userId è FK)                         |
| **messages**      | Messaggi chat per evento                 | N:1 con events, N:1 con users                       |
| **reviews**       | Recensioni (Assegnate all'Organizzatore) | N:1 con users (Organizer/Reviewer), N:1 con events  |

---

## Database

### 1. Tabella `users`
Gestisce gli utenti registrati

| Campo         | Tipo      | Descrizione                                           | 
| :---          | :---      | :---                                                  |
| `id`          | INTEGER   | Chiave primaria (Auto-increment)                      |
| `username`    | TEXT      | Username dell'utente                                  |
| `name`        | TEXT      | Nome dell'utente                                      |
| `surname`     | TEXT      | Cognome dell'utente                                   | 
| `avgScore`    | REAL      | Opzionale recensione se utente è anche organizzatore  |
| `streak`      | INTEGER   | Giorni consecutivi di checkin                         |
| `lastCheckin` | TEXT      | Data dell'ultimo checkin valido                       | 

---

### 2. Tabella `events`
Gestisce gli eventi suggeriti, passati e futuri.

| Campo               | Tipo      | Descrizione                                 |
| :---                | :---      | :---                                        |
| `id`                | INTEGER   | Chiave primaria (Auto-increment)            |
| `title`             | TEXT      | Nome dell'evento                            |
| `type`              | TEXT      | Categoria per filtri                        |
| `description`       | TEXT      | Descrizione estesa                          |
| `date`              | TEXT      | Data e ora in formato ISO                   |
| `location`          | TEXT      | Indirizzo leggibile                         |
| `latitude`          | REAL      | Coordinata per i pin sulla Mappa            |
| `longitude`         | REAL      | Coordinata per i pin sulla Mappa            |
| `organizerId`       | INTEGER   | ID o Nome di chi organizza                  |
| `maxParticipants`   | INTEGER   | Numero massimo partecipanti                 |
| `numParticipants`   | INTEGER   | Numero attuale partecipanti (default 0)     |

---

### 3. Tabella `participants`
Gestisce gli utenti che partecipano ad un evento.

| Campo     | Tipo      | Descrizione                                   |
| :---      | :---      | :---                                          |
| `userId`  | TEXT      | Identificativo dell'utente                    |
| `eventId` | INTEGER   | Identificativo dell'evento                    |
| `join`    | INTEGER   | Flag per indicare se l'utente è joinato       |

---

### 4. Tabella `checkins`
Salva i dati del "Daily Check-in" per tracciare l'umore dell'utente nel tempo.

| Campo     | Tipo      | Descrizione                                   |
| :---      | :---      | :---                                          |
| `id`      | INTEGER   | Chiave primaria                               |
| `userId`  | INTEGER   | Identificativo dell'utente                    |
| `mood`    | TEXT      | Valori: HAPPY, NEUTRAL, SAD, STRESSED         |
| `date`    | TEXT      | Data del check-in (Timestamp ISO)             |  

---

### 5. Tabella `messages`
Gestisce lo storico della chat per ogni specifico evento.

| Campo         | Tipo      | Descrizione                                   |
| :---          | :---      | :---                                          |
| `id`          | INTEGER   | Chiave primaria                               |
| `eventId`     | INTEGER   | Foreign Key (collega il messaggio all'evento) |
| `userId`      | INTEGER   | Chi ha inviato il messaggio                   |
| `username`    | TEXT      | Nome visualizzato                             |
| `text`        | TEXT      | Contenuto del messaggio                       |
| `createdAt`   | TEXT      | Orario di invio                               |

---

### 6. Tabella `reviews`
Per le recensioni degli organizzatori dopo un evento passato.

| Campo        | Tipo      | Descrizione                                 |
| :---         | :---      | :---                                        |
| `id`         | INTEGER   | Chiave primaria                             |
| `eventId`    | INTEGER   | Evento a cui si riferisce la review         |
| `reviewerId` | INTEGER   | Identificativo di chi lascia la recensione  | 
| `organizerId`| INTEGER   | Identificativo dell'organizzatore           |
| `rating`     | REAL      | Numero di stelle (1-5, decimali ammessi)    |


## Riepilogo API

| Metodo    | Endpoint                | Descrizione breve           | Query Params / Note                                         |
| :---      | :---                    | :---                        | :---                                                        |
| **GET**   | `/api/events`           | Ottieni lista eventi        | Default: futuri. Usa `?type=history&userId=X` per i passati.|
| **POST**  | `/api/events`           | Crea un nuovo evento        | Richiede `organizerId`.                                     |
| **GET**   | `/api/events/:id`       | Dettaglio singolo evento    | Include `organizerScore`.                                   |
| **DELETE**| `/api/events/:id`       | Cancella singolo evento     | Richiede `eventId`.                                         |
| **PATCH** | `/api/events/:id`       | Modifica un evento          | Aggiorna solo i campi inviati.                              |
| **POST**  | `/api/events/:id/join`  | Toggle Partecipazione       | Funziona come interruttore (Join / Leave).                  |
| **GET**   | `/api/events/:id/status`| Verifica status iscrizione  | Restituisce `{ joined: true/false }`.                       |
| **POST**  | `/api/checkin`          | Invia check-in              | Restituisce eventi suggeriti.                               |
| **GET**   | `/api/chat/:eventId`    | Messaggi chat evento        | -                                                           |
| **POST**  | `/api/chat`             | Invia messaggio chat        | Richiede `userId` e `eventId`.                              |
| **POST**  | `/api/reviews`          | Crea Recensione             | Aggiorna media voto Organizzatore.                          |
| **GET**   | `/api/reviews/event/:id`| Leggi Recensioni            | Lista recensioni per quell'evento.                          |
| **POST**  | `/api/users`            | Crea Utente                 | -                                                           |
| **GET**   | `/api/users/:id`        | Info Utente                 | Include `avgScore` aggiornato.                              |

Per dettagli e payload vedi le sezioni successive.

## API Endpoints (REST)

Tutte le risposte sono in formato JSON.

### 1. Utenti (Users)

* **Crea un nuovo utente**
    * **POST** `/api/users`
    * **Body:**
        ```json
        {
          "username": "MarioRossi",
          "name": "Mario",
          "surname": "Rossi"
        }
        ```

* **Ottieni Profilo Utente**
    Restituisce l'utente con il suo `avgScore` (Punteggio reputazione) aggiornato.
    * **GET** `/api/users/:id`
    * **Risposta:**
        ```json
        {
          "id": 1,
          "username": "MarioRossi",
          "avgScore": 4.8,
          "streak": 10,
          "lastCheckin": "2025-10-20T07:00:00.000Z"
        }
        ```

### 2. Eventi (Events)

* **Ottieni tutti gli eventi**
    Usato per Home, Mappa e Calendario.
    * **GET** `/api/events` (Eventi Futuri)
    * **GET** `/api/events?type=history&userId=1` (Storico Eventi Utente)
    * **Risposta:**
        ```json
        [
          {
            "id": 1,
            "title": "Sunrise Yoga",
            "type": "nature",
            "date": "2025-10-20T07:00:00.000Z",
            "latitude": 40.785,
            "longitude": -73.968,
            "organizerId": 1,
            "organizerScore": 4.8, 
            "numParticipants": 5
          }
        ]
        ```

* **Crea un nuovo evento**
    * **POST** `/api/events`
    * **Body:**
        ```json
        {
          "title": "Partita Calcetto",
          "description": "5 vs 5",
          "type": "leisure",
          "date": "2025-11-10T19:00:00.000Z",
          "location": "Campo Sportivo",
          "latitude": 45.4642,
          "longitude": 9.1900,
          "organizerId": 1,
          "maxParticipants": 10
        }
        ```

* **Modifica Evento**
    Aggiorna solo i campi forniti.
    * **PATCH** `/api/events/:id`
    * **Body:**
        ```json
        {
          "title": "Partita Calcetto (Annullata)",
          "maxParticipants": 12
        }
        ```

* **Cancella Evento**
    Cancella un singolo evento
    * **DELETE** `/api/events/:id`
    * **Risposta:**
        ```json
        {
          "success": true,
          "message": "Event deleted successfully"
        }
        ```

* **Gestione Partecipazione (Join/Leave)**
    Funziona come un interruttore: se l'utente non c'è, entra. Se c'è, esce.
    * **POST** `/api/events/:id/join`
    * **Body:** `{ "userId": 1 }`

* **Verifica Stato Partecipazione**
    * **GET** `/api/events/:id/status?userId=1`
    * **Risposta:** `{ "joined": true }`

### 3. Daily Check-in

* **Invia umore**
  Restituisce automaticamente eventi suggeriti basati sul mood:  
    Se il mood è 'HAPPY' restituisce eventi di tipo 'Party', 'Sports', 'Games'.  
    Se il mood è 'SAD' restituisce eventi di tipo 'Food & Drinks', 'Nature', 'Leisure'.  
    Se il mood è 'STRESSED' restituisce eventi di tipo 'Wellness', 'Nature', 'Culture'.  
    Se il mood è 'NEUTRAL' restituisce eventi di tipo 'Food & Drinks', 'Leisure', 'Culture', 'Games'.  

    * **POST** `/api/checkin`
    * **Body:**
        ```json
        {
          "userId": 1,
          "mood": "HAPPY",
          "date": "2025-10-20T09:00:00.000Z"
        }
        ```
    * **Risposta:**
        ```json
        {
          "message": "Check-in saved",
          "suggestedEvents": [ ... ]
        }
        ```

### 4. Chat

* **Ottieni messaggi evento**
    * **GET** `/api/chat/:eventId`

* **Invia messaggio**
    * **POST** `/api/chat`
    * **Body:**
        ```json
        {
          "eventId": 1,
          "userId": 1,
          "userName": "Mario",
          "text": "Ciao a tutti!"
        }
        ```

### 5. Recensioni

* **Invia recensione**
    La recensione è assegnata all'organizzatore dell'evento. Aggiorna in tempo reale la sua reputazione.
    * **POST** `/api/reviews`
    * **Body:**
        ```json
        {
          "eventId": 1,
          "reviewerId": 2,
          "organizerId": 1,
          "rating": 5
        }
        ```

* **Leggi recensioni evento**
    * **GET** `/api/reviews/event/:eventId`

---

## WebSocket (Real-time Chat)

Il server utilizza **WebSocket nativi** (libreria `ws`) sulla porta `8080`.
Il client deve connettersi e inviare messaggi come stringhe JSON.

* **Connessione**
  URL: `ws://localhost:8080`

* **Join Event (Entrare in una chat)**
    Appena connesso, il client deve inviare questo payload JSON per ricevere i messaggi di uno specifico evento.
    ```json
    {
      "type": "join",
      "eventId": 1
    }
    ```

* **Send Message (Inviare un messaggio)**
    ```json
    {
      "type": "chat",
      "eventId": 1,
      "userId": 1,
      "userName": "Mario",
      "text": "Ciao a tutti!",
      "createdAt": "2025-10-20T10:00:00.000Z"
    }
    ```

* **Receive Message (Ricezione)**
    Il server invierà al client messaggi JSON con questa struttura:
    ```json
    {
      "type": "chat",
      "eventId": 1,
      "userId": 2,
      "userName": "Luigi",
      "text": "Benvenuti!",
      "createdAt": "..."
    }
    ```