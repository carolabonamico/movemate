# MoveMate Client

This is the client-side of the MoveMate application. It is a React Native application built with Expo.

## Getting Started

### Prerequisites

-   Node.js and npm
-   Expo CLI
-   An Android emulator, iOS simulator, or a physical device with the Expo Go app.

### Installation and Setup

1.  **Clone the repository and navigate to the `client` directory:**
    ```bash
    git clone <repository-url>
    cd movemate/client
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Configure the API endpoint:**
    The client needs to know the address of the server. Open `assets/utils/apiConfig.ts` and set the `API_BASE_URL` to the address of your server. If you are running the server locally, this will likely be `http://<your-ip-address>:3000`.

    > **Note:** When running the app on a physical device, you must use the IP address of your computer on your local network. You cannot use `localhost`.
4.  **Start the development server:**
    ```bash
    npx expo start
    ```
    This will open the Expo developer tools in your browser. You can then run the app on your preferred platform (Android, iOS).
