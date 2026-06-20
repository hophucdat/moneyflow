import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase";

const getCollectionRef = () => {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Chưa đăng nhập");
  }

  return collection(
    db,
    "users",
    user.uid,
    "transactions"
  );
};

export const getTransactions = async () => {
  const snapshot = await getDocs(getCollectionRef());

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

export const addTransaction = async (data) => {
  await addDoc(getCollectionRef(), data);
};

export const updateTransaction = async (id, data) => {
  const user = auth.currentUser;

  await updateDoc(
    doc(
      db,
      "users",
      user.uid,
      "transactions",
      id
    ),
    data
  );
};

export const deleteTransaction = async (id) => {
  const user = auth.currentUser;

  await deleteDoc(
    doc(
      db,
      "users",
      user.uid,
      "transactions",
      id
    )
  );
};