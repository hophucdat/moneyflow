import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";

import { auth } from "../firebase";

const googleProvider = new GoogleAuthProvider();

// =====================
// GOOGLE LOGIN
// =====================
export const loginWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
};

// =====================
// EMAIL LOGIN
// =====================
export const loginWithEmail = async (email, password) => {
  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
  return result.user;
};

// =====================
// REGISTER EMAIL
// =====================
export const registerWithEmail = async (email, password, name) => {
  const result = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  if (name) {
    await updateProfile(result.user, {
      displayName: name,
    });
  }

  return result.user;
};

// =====================
// LOGOUT
// =====================
export const logout = () => signOut(auth);