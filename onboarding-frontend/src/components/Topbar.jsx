import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function Topbar() {
  const { user, logout } = useContext(AuthContext);
  return (
    <div className="topbar">
      <h1>Dashboard</h1>
      {user && (
        <div>
          <span>{user.username}</span>
          <button className="btn logout-btn" onClick={logout}>Logout</button>
        </div>
      )}
    </div>
  );
}