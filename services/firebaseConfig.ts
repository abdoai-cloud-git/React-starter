// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported as analyticsIsSupported } from "firebase/analytics";

// Firebase configuration is provided via Vite env variables.
// Set these in your .env.local file. See README for details.
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
const appId = import.meta.env.VITE_FIREBASE_APP_ID;
const measurementId = import.meta.env.VITE_FIREBASE_MEASUREMENT_ID;

if (!apiKey || !authDomain || !projectId || !storageBucket || !messagingSenderId || !appId) {
  // Throw early with a clear message so developers can configure quickly.
  throw new Error(
    "Missing Firebase configuration. Please set VITE_FIREBASE_* variables in .env.local (see README)."
  );
}

const firebaseConfig: Record<string, string> = {
  apiKey,
  authDomain,
  projectId,
  storageBucket,
  messagingSenderId,
  appId,
};

if (measurementId) {
  firebaseConfig["measurementId"] = measurementId;
}

// Initialize Firebase (support HMR by reusing existing app instance)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Initialize Analytics only if supported and measurementId provided
(async () => {
  try {
    if (measurementId && (await analyticsIsSupported())) {
      // We intentionally ignore the returned analytics instance to avoid unused variable warnings
      getAnalytics(app);
    }
  } catch {
    // Ignore analytics initialization errors to avoid blocking the app
  }
})();

export { app, auth, db };