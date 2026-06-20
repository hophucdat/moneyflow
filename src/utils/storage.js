import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  query,
  orderBy,
} from "firebase/firestore";

import { db, auth } from "../firebase";


const getUID = () => auth.currentUser?.uid;

const colRef = () => {
  const uid = getUID();

  if (!uid) {
    throw new Error("Bạn chưa đăng nhập");
  }

  return collection(
    db,
    "users",
    uid,
    "transactions"
  );
};



// CREATE
export const saveTransaction = async (
  data
) => {
  await addDoc(colRef(), {
    ...data,
    createdAt: new Date().toISOString(),
  });
};

// READ ALL
export const getTransactions =
  async () => {
    const q = query(
      colRef(),
      orderBy("date", "desc")
    );

    const snap = await getDocs(q);

    return snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
  };

// READ ONE
export const getTransactionById =
  async (id) => {
    const uid = getUID();

    if (!uid || !id) return null;

    const ref = doc(
      db,
      "users",
      uid,
      "transactions",
      id
    );

    const snap = await getDoc(ref);

    if (!snap.exists()) {
      return null;
    }

    return {
      id: snap.id,
      ...snap.data(),
    };
  };

// UPDATE
export const updateTransaction =
  async (id, data) => {
    const uid = getUID();

    if (!uid || !id) {
      throw new Error(
        "Thiếu thông tin cập nhật"
      );
    }

    const ref = doc(
      db,
      "users",
      uid,
      "transactions",
      id
    );

    await updateDoc(ref, {
      ...data,
      updatedAt:
        new Date().toISOString(),
    });
  };

// DELETE
export const deleteTransaction =
  async (id) => {
    const uid = getUID();

    if (!uid || !id) {
      throw new Error(
        "Thiếu thông tin xóa"
      );
    }

    const ref = doc(
      db,
      "users",
      uid,
      "transactions",
      id
    );

    await deleteDoc(ref);
  };