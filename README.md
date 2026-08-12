# Task Management App

A robust, cross-platform Task Management application built with React Native. This app supports offline data storage with background syncing to Firestore, local push notifications for task reminders, dark/light themes, and full multi-environment configurations.

## Architecture & Libraries

### Core Architecture
- **React Native CLI**: Bootstrapped for maximum native control.
- **Modular Folder Structure**: The codebase is organized by feature (e.g., `src/features/auth`, `src/features/tasks`, `src/features/settings`) to ensure scalability and maintainability.
- **Redux Toolkit**: Centralized state management for Authentication state and UI Theme preferences.
- **React Navigation**: Separated into an Auth Stack (for unauthenticated users) and an App Stack (for authenticated users) with lazy-loaded screens to improve startup performance.

### Data & Offline Sync
- **WatermelonDB (SQLite)**: Used as the ultra-fast local database for complete offline support. WatermelonDB operates reactively, meaning UI components instantly update when local data changes.
- **Firebase Firestore**: Used as the cloud backend.
- **Custom Sync Engine**: The app uses WatermelonDB's `synchronize` primitive combined with the Firebase v9 Modular API. It pulls changes since the last sync and pushes local offline edits to Firestore in batches.

### Notifications & Config
- **Notifee**: Handles rich local push notifications for task due date reminders (works on both iOS and Android).
- **React Native Config**: Manages multi-environment variables (Development, Staging, Production).

---

## How to Run the App in Each Environment

This app supports three environments: **Development**, **Staging**, and **Production**. The configurations are stored in `.env.development`, `.env.staging`, and `.env.production`.

### 1. Install Dependencies
```sh
yarn install
cd ios && pod install && cd ..
```

### 2. Running on Android
React Native Config is fully integrated into `build.gradle`.

- **Development** (uses `.env.development`):
  ```sh
  yarn android
  ```
- **Staging** (uses `.env.staging`):
  ```sh
  ENVFILE=.env.staging npx react-native run-android --variant=stagingDebug
  ```
- **Production / Release** (uses `.env.production`):
  ```sh
  ENVFILE=.env.production npx react-native run-android --variant=release
  ```

### 3. Running on iOS
For iOS, environment variables are injected using Xcode Schemes.

1. Open `ios/TaskManagement.xcworkspace` in Xcode.
2. Go to **Product > Scheme > Manage Schemes**.
3. Duplicate the default scheme twice, naming them **TaskManagement Staging** and **TaskManagement Production**.
4. Edit the **Staging** scheme:
   - Go to **Build > Pre-actions**.
   - Add a "New Run Script Action".
   - Set the script to: `echo ".env.staging" > /tmp/envfile`
5. Edit the **Production** scheme:
   - Go to **Build > Pre-actions**.
   - Add a "New Run Script Action".
   - Set the script to: `echo ".env.production" > /tmp/envfile`
6. You can now select the appropriate Scheme in Xcode and hit **Run** (Cmd + R), or use the CLI:
   ```sh
   npx react-native run-ios --scheme "TaskManagement Staging"
   ```

---

## Known Limitations & Future Improvements

1. **Conflict Resolution**: The current sync engine uses a "last write wins" approach via Firestore timestamps. More granular conflict resolution could be implemented for complex offline edits.
2. **Firebase Cloud Messaging (FCM)**: While local push notifications are fully implemented via Notifee, remote server push notifications via FCM (though initialized) are not yet hooked up to a backend trigger system.

---

*This project was completed as part of a Take-Home Assignment.*
