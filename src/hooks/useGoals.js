import { useEffect, useState } from "react";
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

export function useGoals() {
  const { currentUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting local state when the user signs out is intentional
      setGoals([]);
      setLoading(false);
      return;
    }
    const ref = collection(db, "users", currentUser.uid, "goals");
    const q = query(ref, orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snap) => {
      setGoals(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const goalsRef = () => collection(db, "users", currentUser.uid, "goals");

  const addGoal = async (data) => {
    await addDoc(goalsRef(), {
      title: data.title,
      description: data.description || "",
      targetDate: data.targetDate || "",
      linkedTaskIds: data.linkedTaskIds || [],
      createdAt: serverTimestamp(),
    });
  };

  const updateGoal = async (id, changes) => updateDoc(doc(goalsRef(), id), changes);
  const deleteGoal = async (id) => deleteDoc(doc(goalsRef(), id));

  return { goals, loading, addGoal, updateGoal, deleteGoal };
}

// Progress is derived from linked tasks so it can never silently drift out
// of sync with what's actually done on the board.
export function goalProgress(goal, tasks) {
  if (!goal.linkedTaskIds?.length) return 0;
  const linked = tasks.filter((t) => goal.linkedTaskIds.includes(t.id));
  if (!linked.length) return 0;
  const done = linked.filter((t) => t.completed).length;
  return Math.round((done / linked.length) * 100);
}
