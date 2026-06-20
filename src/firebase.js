import { initializeApp } from "firebase/app";

import { getFirestore } from "firebase/firestore";

import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBdVGJG4Ul8i-055ngHRVugeBf5HRxazQ8",
  authDomain: "moneyflow-4c4b3.firebaseapp.com",
  projectId: "moneyflow-4c4b3",
  storageBucket: "moneyflow-4c4b3.firebasestorage.app",
  messagingSenderId: "742139366930",
  appId: "1:742139366930:web:6a3d75704d806ebc8692cb",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

export const googleProvider =
  new GoogleAuthProvider();

export const facebookProvider =
  new FacebookAuthProvider();

export default app;