
# MoveMate Backend

This is the backend server for the MoveMate application. It is a Node.js application using Express.js and SQLite.

## Technologies
- **Node.js + Express.js**
- **SQLite** (file: `movemate.db`)

The server runs at `http://localhost:3000`

---


## Database Structure (Entities & Relationships)

**Main Entities:**

| Entity         | Description                                 | Main Relationships                                 |
| :---           | :---                                        | :---                                               |
| **users**      | Users (Organizers and Participants)         | 1:N with events, reviews, messages                  |
| **events**     | Events (past, future, suggested)            | 1:N with messages, reviews, participants           |
| **participants**| Pivot table for event participation         | N:M between users and events (Composite Key)        |
| **checkins**   | Daily user check-ins                        | N:1 with users (userId is FK)                      |
| **messages**   | Chat messages per event                     | N:1 with events, N:1 with users                    |
| **reviews**    | Reviews (for Organizers)                    | N:1 with users (Organizer/Reviewer), N:1 with events|

---

## Database Tables

### 1. `users`
Registered users

| Field         | Type      | Description                                         |
| :---          | :---      | :---                                                |
| `id`          | INTEGER   | Primary key (Auto-increment)                        |
| `username`    | TEXT      | Unique username                                     |
| `name`        | TEXT      | User's first name                                   |
| `surname`     | TEXT      | User's last name                                    |
| `avgScore`    | REAL      | Average review score (if user is organizer)         |
| `streak`      | INTEGER   | Consecutive check-in days                           |
| `lastCheckin` | TEXT      | Last valid check-in date (ISO string)               |

### 2. `events`
Suggested, past, and future events

| Field             | Type      | Description                                 |
| :---              | :---      | :---                                        |
| `id`              | INTEGER   | Primary key (Auto-increment)                |
| `title`           | TEXT      | Event name                                  |
| `type`            | TEXT      | Category for filtering                      |
| `description`     | TEXT      | Extended description                        |
| `date`            | TEXT      | Date and time (ISO string)                  |
| `location`        | TEXT      | Readable address                            |
| `latitude`        | REAL      | Map pin latitude                            |
| `longitude`       | REAL      | Map pin longitude                           |
| `organizerId`     | INTEGER   | Organizer's user ID                         |
| `maxParticipants` | INTEGER   | Maximum number of participants              |
| `numParticipants` | INTEGER   | Current number of participants (default 0)  |

### 3. `participants`
Users participating in an event

| Field         | Type      | Description                                   |
| :---          | :---      | :---                                          |
| `userId`      | INTEGER   | User identifier (FK)                          |
| `eventId`     | INTEGER   | Event identifier (FK)                         |
| `joinStatus`  | INTEGER   | 0: Not joined/left, 1: Joined                 |

### 4. `checkins`
Daily check-in data to track user mood

| Field     | Type      | Description                                   |
| :---      | :---      | :---                                          |
| `id`      | INTEGER   | Primary key                                   |
| `userId`  | INTEGER   | User identifier (FK)                          |
| `mood`    | TEXT      | Values: HAPPY, NEUTRAL, SAD, STRESSED         |
| `date`    | TEXT      | Check-in date (ISO timestamp)                 |

### 5. `messages`
Chat history for each event

| Field       | Type      | Description                                   |
| :---        | :---      | :---                                          |
| `id`        | INTEGER   | Primary key                                   |
| `eventId`   | INTEGER   | Event FK                                      |
| `userId`    | INTEGER   | Sender user FK                                |
| `userName`  | TEXT      | Display name                                  |
| `text`      | TEXT      | Message content                               |
| `createdAt` | TEXT      | Sent timestamp (ISO)                          |

### 6. `reviews`
Reviews for organizers after past events

| Field         | Type      | Description                                 |
| :---          | :---      | :---                                        |
| `id`          | INTEGER   | Primary key                                 |
| `eventId`     | INTEGER   | Event reviewed (FK)                         |
| `reviewerId`  | INTEGER   | Reviewer user ID (FK)                       |
| `organizerId` | INTEGER   | Organizer user ID (FK)                      |
| `rating`      | REAL      | Star rating (1-5, decimals allowed)         |


## API Documentation

All responses are in JSON format. Below is a detailed description of each endpoint, including request/response bodies and possible error messages.

---

### Users

#### Create a new user
**POST** `/api/users`

**Request Body:**
```
{
    "username": "MarioRossi",
    "name": "Mario",
    "surname": "Rossi"
}
```

**Response:**
```
{
    "id": 1,
    "username": "MarioRossi",
    "name": "Mario",
    "surname": "Rossi",
    "avgScore": 0,
    "streak": 0,
    "lastCheckin": null
}
```

**Error Responses:**
- 409: `{ "error": "Username already taken" }`
- 400: `{ "error": "[Field] is required" }`
- 500: `{ "error": "Internal server error" }`

#### Get user profile
**GET** `/api/users/:id`

**Response:**
```
{
    "id": 1,
    "username": "MarioRossi",
    "avgScore": 4.8,
    "streak": 10,
    "lastCheckin": "2025-10-20T07:00:00.000Z"
}
```

**Error Responses:**
- 400: `{ "error": "Invalid user ID" }`
- 404: `{ "error": "User not found" }`
- 500: `{ "error": "Internal server error" }`

---

### Events

#### Get all events
**GET** `/api/events`

**Query Params:**
- `type=history&userId=X` (for user event history)

**Response:**
```
[
    {
        "id": 1,
        "title": "Sunrise Yoga",
        "type": "nature",
        "description": "...",
        "date": "2025-10-20T07:00:00.000Z",
        "location": "Central Park",
        "latitude": 40.785,
        "longitude": -73.968,
        "organizerId": 1,
        "organizerScore": 4.8,
        "maxParticipants": 10,
        "numParticipants": 5
    }
]
```

**Error Responses:**
- 400: `{ "error": "Invalid type parameter. Use \"history\" or omit for upcoming events." }`
- 400: `{ "error": "userId is required and must be a number for history type." }`
- 500: `{ "error": "Internal server error" }`

#### Create a new event
**POST** `/api/events`

**Request Body:**
```
{
    "title": "Soccer Match",
    "description": "5 vs 5",
    "type": "leisure",
    "date": "2025-11-10T19:00:00.000Z",
    "location": "Sports Field",
    "latitude": 45.4642,
    "longitude": 9.1900,
    "organizerId": 1,
    "maxParticipants": 10
}
```

**Response:**
Returns the created event object (see above).

**Error Responses:**
- 404: `{ "error": "Organizer not found" }`
- 400: `{ "error": "[Field] is required" }`, `{ "error": "Event must be in the future" }`, etc.
- 500: `{ "error": "Internal server error" }`


#### Get event details
**GET** `/api/events/:id`

**Request Body:**
None

**Returns:**
Event object (see above), including `organizerScore`.

**Error Responses:**
- 400: `{ "error": "Invalid event ID" }`
- 404: `{ "error": "Event not found" }`
- 500: `{ "error": "Internal server error" }`


#### Update an event
**PATCH** `/api/events/:id`

**Request Body:**
Partial event object (only fields to update).

**Returns:**
Updated event object.

**Error Responses:**
- 404: `{ "error": "Event not found or no changes made" }`
- 400: `{ "error": "Cannot reduce maxParticipants" }`, etc.
- 500: `{ "error": "Internal server error" }`


#### Delete an event
**DELETE** `/api/events/:id`

**Request Body:**
```
{
    "userId": 1
}
```

**Returns:**
```
{
    "success": true,
    "message": "Event deleted successfully"
}
```

**Error Responses:**
- 404: `{ "error": "Event not found" }`
- 403: `{ "error": "Only the organizer can delete this event" }`
- 500: `{ "error": "Internal server error" }`


#### Join/Leave event (toggle)
**POST** `/api/events/:id/join`

**Request Body:**
```
{
    "userId": 1
}
```

**Returns:**
```
{
    "joined": true
}
```

**Error Responses:**
- 404: `{ "error": "User not found" }`, `{ "error": "Event not found" }`
- 400: `{ "error": "Event is full" }`, `{ "error": "Cannot join a past event" }`
- 500: `{ "error": "Internal server error" }`


#### Check participation status
**GET** `/api/events/:id/status?userId=1`

**Request Body:**
None

**Returns:**
```
{
    "joined": true
}
```

**Error Responses:**
- 400: `{ "error": "Invalid event ID" }`
- 400: `{ "error": "Invalid user ID" }`
- 500: `{ "error": "Internal server error" }`

---

### Daily Check-in


#### Submit mood check-in
**POST** `/api/checkin`

**Request Body:**
```
{
    "userId": 1,
    "mood": "HAPPY",
    "date": "2025-10-20T09:00:00.000Z"
}
```

**Returns:**
```
{
    "message": "Check-in saved",
    "suggestedEvents": [ /* array of event objects */ ]
}
```

**Error Responses:**
- 500: `{ "error": "Internal server error" }`

#### Check if user has checked in today
**GET** `/api/checkin/today/:userId`

**Request Body:**
None

**Returns:**
```
{
    "hasCheckedInToday": true
}
```

**Error Responses:**
- 400: `{ "error": "Invalid user ID" }`
- 500: `{ "error": "Internal server error" }`

#### Get today's check-in details
**GET** `/api/checkin/today/details/:userId`

**Request Body:**
None

**Returns:**
Check-in object for today or null:
```
{
    "id": 1,
    "userId": 1,
    "mood": "HAPPY",
    "date": "2025-10-20T09:00:00.000Z"
}
```
or `null` if not checked in.

**Error Responses:**
- 400: `{ "error": "Invalid user ID" }`
- 500: `{ "error": "Internal server error" }`


#### Get suggested events by mood
**GET** `/api/checkin/suggested/:userId/:mood`

**Request Body:**
None

**Returns:**
```
{
    "suggestedEvents": [ /* array of event objects */ ]
}
```

**Error Responses:**
- 400: `{ "error": "Invalid user ID" }`
- 400: `{ "error": "Mood parameter is required" }`
- 500: `{ "error": "Internal server error" }`

---

### Chat


#### Get messages for an event
**GET** `/api/chat/:eventId`

**Request Body:**
None

**Returns:**
Array of message objects for the event:
```
[
    {
        "id": 1,
        "eventId": 1,
        "userId": 2,
        "userName": "Luigi",
        "text": "Welcome!",
        "createdAt": "2025-10-20T10:00:00.000Z"
    }
]
```

**Error Responses:**
- 404: `{ "error": "Event not found" }`
- 500: `{ "error": "Internal server error" }`


#### Send a chat message
**POST** `/api/chat`

**Request Body:**
```
{
    "eventId": 1,
    "userId": 1,
    "userName": "Mario",
    "text": "Hello everyone!"
}
```

**Returns:**
The created message object:
```
{
    "id": 1,
    "eventId": 1,
    "userId": 1,
    "userName": "Mario",
    "text": "Hello everyone!",
    "createdAt": "2025-10-20T10:00:00.000Z"
}
```

**Error Responses:**
- 404: `{ "error": "Event not found" }`, `{ "error": "User not found" }`
- 400: `{ "error": "Message text cannot be empty" }`
- 500: `{ "error": "Internal server error" }`

---

### Reviews


#### Create a review
**POST** `/api/reviews`

**Request Body:**
```
{
    "eventId": 1,
    "reviewerId": 2,
    "organizerId": 1,
    "rating": 5
}
```

**Returns:**
The created review object:
```
{
    "id": 1,
    "eventId": 1,
    "reviewerId": 2,
    "organizerId": 1,
    "rating": 5
}
```

**Error Responses:**
- 404: `{ "error": "Event not found" }`
- 400: `{ "error": "Rating must be between 1 and 5" }`, `{ "error": "You already reviewed this event" }`, etc.
- 403: `{ "error": "You cannot review your own event" }`
- 500: `{ "error": "Internal server error" }`


#### Get reviews for an event
**GET** `/api/reviews/event/:eventId`

**Request Body:**
None

**Returns:**
Array of review objects for the event:
```
[
    {
        "id": 1,
        "eventId": 1,
        "reviewerId": 2,
        "organizerId": 1,
        "rating": 5
    }
]
```

**Error Responses:**
- 400: `{ "error": "Invalid event ID" }`
- 500: `{ "error": "Internal server error" }`

---

## WebSocket (Real-time Chat)

The server uses native **WebSocket** (`ws` library) on port `8080`.
The client must connect and send messages as JSON strings.

### Connection
URL: `ws://localhost:8080`

### Join Event (enter a chat)
Immediately after connecting, the client must send this JSON payload to join a specific event chat:
```
{
    "type": "join",
    "eventId": 1
}
```

### Send Message
```
{
    "type": "chat",
    "eventId": 1,
    "userId": 1,
    "userName": "Mario",
    "text": "Hello everyone!",
    "createdAt": "2025-10-20T10:00:00.000Z"
}
```

### Receive Message
The server will send clients JSON messages with this structure:
```
{
    "type": "chat",
    "eventId": 1,
    "userId": 2,
    "userName": "Luigi",
    "text": "Welcome!",
    "createdAt": "..."
}
```
