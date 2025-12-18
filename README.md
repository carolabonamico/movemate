# Team: UxBusters

Human Computer Interaction

2025/2026

## Project: MoveMate

### Setup

#### Server
1. Navigate to the `server` directory and install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Create a `.env` file in the `server` directory with the following content:
   ```
   PORT=3000
   ```
   You can change the port if needed (e.g., if 3000 is already in use).
3. Start the server:
   - For development (with auto-reload):
     ```bash
     npm run dev
     ```
   - For production:
     ```bash
     npm start
     ```
   The server will run on `http://localhost:3000`.

#### Client
1. Navigate to the `client` directory and install dependencies:
   ```bash
   cd client
   npm install
   ```
2. Start the Expo development server:
   ```bash
   npx expo start
   ```

