import { useEffect } from "react";

// n = new task, / = focus search, Escape = close whatever's open.
// Ignored while typing in an input/textarea/select so shortcuts don't
// hijack normal typing.
export function useKeyboardShortcuts({ onNewTask, onFocusSearch, onEscape }) {
  useEffect(() => {
    const handler = (e) => {
      const tag = e.target.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target.isContentEditable;

      if (e.key === "Escape") {
        onEscape?.();
        return;
      }

      if (typing) return;

      if (e.key === "n") {
        e.preventDefault();
        onNewTask?.();
      } else if (e.key === "/") {
        e.preventDefault();
        onFocusSearch?.();
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onNewTask, onFocusSearch, onEscape]);
}
