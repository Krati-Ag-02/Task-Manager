import { forwardRef } from "react";
import { FiSearch, FiPlus, FiLogOut } from "react-icons/fi";
import ThemeSwitcher from "./ThemeSwitcher";
import { useAuth } from "../contexts/AuthContext";

const TopBar = forwardRef(function TopBar(
  { search, setSearch, onNewTask, theme, setTheme },
  searchRef
) {
  const { currentUser, logOut } = useAuth();

  return (
    <div className="topbar">
      <div className="search-box">
        <FiSearch aria-hidden="true" />
        <input
          ref={searchRef}
          type="text"
          placeholder="Search tasks, tags, notes… (press /)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="topbar-actions">
        <button className="new-task-btn" onClick={onNewTask} title="New task (n)">
          <FiPlus /> New task
        </button>
        <ThemeSwitcher theme={theme} setTheme={setTheme} />
        <div className="user-chip" title={currentUser?.email}>
          {(currentUser?.email || "?")[0].toUpperCase()}
        </div>
        <button className="icon-btn" onClick={logOut} aria-label="Sign out" title="Sign out">
          <FiLogOut />
        </button>
      </div>
    </div>
  );
});

export default TopBar;
