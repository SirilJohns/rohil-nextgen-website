import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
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
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { firebaseConfig, app, auth, db };