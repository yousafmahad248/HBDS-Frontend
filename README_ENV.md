# API Configuration Instructions

This project uses environment variables to manage the Backend API URL. This prevents "Network request failed" errors when your computer's local IP address changes.

## How to Update the IP Address

If your computer's IP address changes (e.g., when joining a different Wi-Fi), follow these steps:

1.  **Find your current IP**:
    - Open terminal and run `ipconfig` (Windows) or `ifconfig` (Mac/Linux).
    - Look for the `IPv4 Address`.

2.  **Update `.env`**:
    - Open the `.env` file in the root of the `HBDS` directory.
    - Update the `EXPO_PUBLIC_API_URL` line:
      ```env
      EXPO_PUBLIC_API_URL=http://YOUR_NEW_IP:5000/api
      ```

3.  **Restart Expo**:
    - Stop the current Expo server (Ctrl+C).
    - Restart it with the clear cache flag to ensure the new environment variables are loaded:
      ```bash
      npx expo start --clear
      ```

## Why use EXPO_PUBLIC_?
Expo automatically loads environment variables that start with `EXPO_PUBLIC_` into the application bundle, making them accessible via `process.env.EXPO_PUBLIC_VARIABLE_NAME`.
