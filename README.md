# MoveMate

MoveMate is a mobile application designed to help people connect and participate in local events and activities. Whether you're looking for a study group, a sports team, or a casual hangout, MoveMate helps you find your community.

## Team: UxBusters

- Human Computer Interaction
- 2025/2026

## Project Structure

The project is divided into two main parts:

-   `client`: A React Native mobile application built with Expo.
-   `server`: A Node.js backend with an Express.js API and an SQLite database.

## Setup

### Root Directory

First, install the dependencies in the root directory:
```bash
npm install
```

### Server

1.  Navigate to the `server` directory:
    ```bash
    cd server
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  The server uses an SQLite database, which is a file-based database. The `database.js` file will automatically create the `movemate.db` file in the `server` directory when the server starts.
4.  Start the server:
    -   For development (with auto-reload using `nodemon`):
        ```bash
        npm run dev
        ```
    -   For production:
        ```bash
        npm start
        ```
    The server will run on `http://localhost:3000` by default.

### Client

1.  Navigate to the `client` directory:
    ```bash
    cd client
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  The client needs to know the address of the server. Open `client/assets/utils/apiConfig.ts` and set the `API_BASE_URL` to the address of your server. If you are running the server locally on the default port, the address will likely be `http://<your-ip-address>:3000`.
    > **Note:** When running the app on a physical device, you must use the IP address of your computer on your local network. You cannot use `localhost`.
4.  Start the Expo development server:
    ```bash
    npx expo start
    ```
    This will open the Expo developer tools in your browser. You can then run the app on an Android emulator, an iOS simulator, or on your physical device using the Expo Go app.