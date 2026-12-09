import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAe9enEvp9ZBeLqZKSZw-ctSW1fRHlRzsE",
    authDomain: "rohil-nextgen-assessment.firebaseapp.com",
    projectId: "rohil-nextgen-assessment",
    storageBucket: "rohil-nextgen-assessment.firebasestorage.app",
    messagingSenderId: "651170508461",
    appId: "1:651170508461:web:44772d773a992282c0e024",
    measurementId: "G-J2J5VS86PV"
};

// Prevent duplicate Firebase app initialization across Assessment module scripts
const app = getApps().find((a) => a.name === "[DEFAULT]") || initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Isolated named app on the exact same Firebase project keeps Admin sessions (students.html)
// independent from Student sessions (assessment.html) so student visits to students.html
// never sign out active student sessions across the origin.
const ADMIN_APP_NAME = "rohil-admin";
const adminApp = getApps().find((a) => a.name === ADMIN_APP_NAME) || initializeApp(firebaseConfig, ADMIN_APP_NAME);
const adminAuth = getAuth(adminApp);
const adminDb = getFirestore(adminApp);

const persistencePromiseByAuth = new WeakMap();

export function ensureAuthPersistence(targetAuth = auth) {
  if (!targetAuth || typeof setPersistence !== "function") {
    return Promise.resolve();
  }
  if (persistencePromiseByAuth.has(targetAuth)) {
    return persistencePromiseByAuth.get(targetAuth);
  }
  const promise = setPersistence(targetAuth, browserLocalPersistence)
    .catch(() => setPersistence(targetAuth, browserSessionPersistence))
    .catch(() => {
      // Preserve in-memory auth fallback if storage APIs are blocked
    });
  persistencePromiseByAuth.set(targetAuth, promise);
  return promise;
}

export async function waitForAuthReady(targetAuth = auth) {
  await ensureAuthPersistence(targetAuth);
  if (targetAuth && typeof targetAuth.authStateReady === "function") {
    try {
      await targetAuth.authStateReady();
    } catch {
      // Let onAuthStateChanged handle edge failures
    }
  }
}

// Start persistence initialization immediately on module load
auth._rnPersistencePromise = ensureAuthPersistence(auth);
auth._rnWaitReady = () => waitForAuthReady(auth);
adminAuth._rnPersistencePromise = ensureAuthPersistence(adminAuth);
adminAuth._rnWaitReady = () => waitForAuthReady(adminAuth);

export { firebaseConfig, app, auth, db, adminApp, adminAuth, adminDb };