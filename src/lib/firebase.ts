/**
 * Firebase client initialization.
 *
 * These config values are the *public* Web App config for the Firebase project
 * `reviewdashboard-8d31a` (project number 631251430341). Firebase web config is
 * designed to be shipped to the browser, so it is safe to commit; access is
 * controlled by Security Rules, not by hiding these keys. Values can still be
 * overridden per-environment via NEXT_PUBLIC_FIREBASE_* env vars.
 *
 * The app is initialized lazily and reused across hot reloads / serverless
 * invocations. No Firebase products are wired up yet (the dashboard runs on
 * local mock + scraped data) — this is the foundation for adding Firestore,
 * Auth, Analytics, etc. later.
 */
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ??
    "AIzaSyAVtgwF7OeRHmVGlOA03GhyHQ4VqkhJfp4",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
    "reviewdashboard-8d31a.firebaseapp.com",
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "reviewdashboard-8d31a",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ??
    "reviewdashboard-8d31a.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "631251430341",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ??
    "1:631251430341:web:535478ae47f561c33439ac",
};

/** The initialized Firebase app (singleton). */
export const firebaseApp: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export { firebaseConfig };
