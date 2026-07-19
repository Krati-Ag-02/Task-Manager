import { useEffect, useState } from "react";
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

export function useNotes() {
  const { currentUser } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting local state when the user signs out is intentional
      setNotes([]);
      setLoading(false);
      return;
    }
    const ref = collection(db, "users", currentUser.uid, "notes");
    const q = query(ref, orderBy("updatedAt", "desc"));
    const unsubscribe = onSnapshot(q, (snap) => {
      setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const notesRef = () => collection(db, "users", currentUser.uid, "notes");

  const addNote = async (title) => {
    const created = await addDoc(notesRef(), {
      title: title || "Untitled",
      content: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return created.id;
  };

  const updateNote = async (id, changes) =>
    updateDoc(doc(notesRef(), id), { ...changes, updatedAt: serverTimestamp() });

  const deleteNote = async (id) => deleteDoc(doc(notesRef(), id));

  return { notes, loading, addNote, updateNote, deleteNote };
}
