import { useEffect, useState } from "react";
import { collection, onSnapshot, addDoc, query, orderBy, limit, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

export function useFocusSessions() {
  const { currentUser } = useAuth();
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting local state when the user signs out is intentional
      setSessions([]);
      return;
    }
    const ref = collection(db, "users", currentUser.uid, "focusSessions");
    const q = query(ref, orderBy("completedAt", "desc"), limit(20));
    const unsubscribe = onSnapshot(q, (snap) => {
      setSessions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, [currentUser]);

  const logSession = async (taskTitle, minutes) => {
    if (!currentUser) return;
    const ref = collection(db, "users", currentUser.uid, "focusSessions");
    await addDoc(ref, { taskTitle: taskTitle || "Focus session", minutes, completedAt: serverTimestamp() });
  };

  return { sessions, logSession };
}
