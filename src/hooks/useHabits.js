import { useEffect, useState } from "react";
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

const todayStr = () => new Date().toISOString().split("T")[0];

export function useHabits() {
  const { currentUser } = useAuth();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting local state when the user signs out is intentional
      setHabits([]);
      setLoading(false);
      return;
    }
    const ref = collection(db, "users", currentUser.uid, "habits");
    const q = query(ref, orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snap) => {
      setHabits(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const habitsRef = () => collection(db, "users", currentUser.uid, "habits");

  const addHabit = async (title) => {
    await addDoc(habitsRef(), { title, completions: [], createdAt: serverTimestamp() });
  };

  const toggleToday = async (habit) => {
    const today = todayStr();
    const has = habit.completions.includes(today);
    const next = has ? habit.completions.filter((d) => d !== today) : [...habit.completions, today];
    await updateDoc(doc(habitsRef(), habit.id), { completions: next });
  };

  const deleteHabit = async (id) => deleteDoc(doc(habitsRef(), id));

  return { habits, loading, addHabit, toggleToday, deleteHabit };
}

export function habitStreak(habit) {
  const set = new Set(habit.completions);
  let streak = 0;
  const cursor = new Date();
  if (!set.has(cursor.toISOString().split("T")[0])) cursor.setDate(cursor.getDate() - 1);
  while (set.has(cursor.toISOString().split("T")[0])) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
