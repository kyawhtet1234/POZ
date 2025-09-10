
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "pointzenith-5lfgh",
  appId: "1:772914603589:web:d262c5d72dd58ff7c2a52c",
  storageBucket: "pointzenith-5lfgh.firebasestorage.app",
  apiKey: "AIzaSyCk2MexJ3FtWVQNZ_UDZfJHTqm5JEPeRNQ",
  authDomain: "pointzenith-5lfgh.firebaseapp.com",
  messagingSenderId: "772914603589",
  measurementId: "G-59FW559HTW"
};


// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
