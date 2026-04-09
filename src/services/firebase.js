// Firebase configuration and initialization
// Uses environment variables — set these in .env
// Falls back to demo mode if not configured
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-api-key",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo-project",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "demo.appspot.com",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "000000000",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:000:web:000",
};

export const isDemoMode = !import.meta.env.VITE_FIREBASE_API_KEY;

let app, auth, googleProvider, db, storage;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    db = getFirestore(app);
    storage = getStorage(app);
} catch (error) {
    console.warn("Firebase init failed, running in demo mode:", error.message);
}

export { auth, googleProvider, db, storage };
export default app;
