import { initializeApp, getApps } from '@react-native-firebase/app';
import '@react-native-firebase/auth';
import '@react-native-firebase/firestore';
import Config from 'react-native-config';

export async function setupFirebase() {
  if (!getApps().length) {
    await initializeApp({
      apiKey: Config.FIREBASE_API_KEY as string,
      authDomain: Config.FIREBASE_AUTH_DOMAIN as string,
      projectId: Config.FIREBASE_PROJECT_ID as string,
      storageBucket: Config.FIREBASE_STORAGE_BUCKET as string,
      messagingSenderId: Config.FIREBASE_MESSAGING_SENDER_ID as string,
      appId: Config.FIREBASE_APP_ID as string,
      databaseURL: Config.FIREBASE_DATABASE_URL as string,
    });
  }
}
