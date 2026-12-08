import { getApp, getApps, initializeApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Valores lidos do arquivo .env (veja .env.example). Variáveis EXPO_PUBLIC_*
// são embutidas no app no momento do build.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigurado = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

function criarAuth(app: ReturnType<typeof getApp>): FirebaseAuth.Auth {
  // No navegador o Firebase já guarda a sessão (IndexedDB).
  if (Platform.OS === 'web') return FirebaseAuth.getAuth(app);
  // No celular a sessão é guardada no AsyncStorage. Esta função só existe no
  // build React Native do Firebase, por isso não aparece nos tipos padrão.
  const { getReactNativePersistence } = FirebaseAuth as unknown as {
    getReactNativePersistence: (storage: typeof AsyncStorage) => FirebaseAuth.Persistence;
  };
  return FirebaseAuth.initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

let auth: FirebaseAuth.Auth;
let db: Firestore;

if (firebaseConfigurado) {
  const jaIniciado = getApps().length > 0;
  const app = jaIniciado ? getApp() : initializeApp(firebaseConfig);
  auth = jaIniciado ? FirebaseAuth.getAuth(app) : criarAuth(app);
  db = getFirestore(app);
}

// Só use auth/db quando firebaseConfigurado for true (o layout raiz garante isso).
export { auth, db };
