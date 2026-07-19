import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

function nextDueDate(dueDate, frequency) {
  const base = dueDate ? new Date(dueDate) : new Date();
  if (frequency === "weekly") base.setDate(base.getDate() + 7);
  else base.setDate(base.getDate() + 1);
  return base.toISOString().split("T")[0];
}

// Wraps Firestore's realtime listener + CRUD calls for the signed-in user's
// task collection. Every write is safe to fire-and-forget because
// onSnapshot re-syncs local state after each change.
export function useTasks() {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!currentUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resetting local state when the user signs out is intentional, not a derived-state anti-pattern
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const tasksRef = collection(db, "users", currentUser.uid, "tasks");
    const q = query(tasksRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setTasks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Firestore listener error:", err);
        setError("Couldn't load your tasks. Check your Firestore setup and security rules.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const tasksRef = () => collection(db, "users", currentUser.uid, "tasks");

  const addTask = async (task) => {
    await addDoc(tasksRef(), {
      title: task.title,
      description: task.description || "",
      priority: task.priority || "low",
      dueDate: task.dueDate || "",
      tags: task.tags || [],
      subtasks: task.subtasks || [],
      recurring: task.recurring || "none",
      completed: false,
      createdAt: serverTimestamp(),
    });
  };

  const updateTask = async (id, changes) => {
    await updateDoc(doc(tasksRef(), id), changes);
  };

  // Toggling complete on a recurring task spawns the next occurrence instead
  // of just flipping the flag, so the series keeps going.
  const toggleComplete = async (id, wasCompleted) => {
    const task = tasks.find((t) => t.id === id);
    const nowCompleting = !wasCompleted;

    await updateDoc(doc(tasksRef(), id), {
      completed: nowCompleting,
      completedAt: nowCompleting ? serverTimestamp() : null,
    });

    if (nowCompleting && task?.recurring && task.recurring !== "none") {
      await addDoc(tasksRef(), {
        title: task.title,
        description: task.description || "",
        priority: task.priority,
        dueDate: nextDueDate(task.dueDate, task.recurring),
        tags: task.tags || [],
        subtasks: (task.subtasks || []).map((s) => ({ ...s, done: false })),
        recurring: task.recurring,
        completed: false,
        createdAt: serverTimestamp(),
      });
    }
  };

  const deleteTask = async (id) => {
    await deleteDoc(doc(tasksRef(), id));
  };

  return { tasks, loading, error, addTask, updateTask, toggleComplete, deleteTask };
}
