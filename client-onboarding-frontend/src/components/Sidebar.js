import { NavLink, useNavigate } from "react-router-dom";  
import { useEffect, useState } from "react";
import "../styles.css";
import logo from "../assets/logo.png";

export default function Sidebar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Fetch profile based on current access token
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setUser(null); // No token, treat as guest
        return;
      }

      const response = await fetch("http://127.0.0.1:8000/api/auth/profile/", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        console.error("Profile API failed:", response.status);
        setUser(null);
        return;
      }

      const data = await response.json();
      setUser(data); // Always update with fresh backend data

    } catch (error) {
      console.error("Profile fetch error:", error);
      setUser(null);
    }
  };

  // Run fetchProfile on mount and listen for token changes in localStorage
  useEffect(() => {
    fetchProfile();

    const handleStorageChange = (e) => {
      if (e.key === "access_token") fetchProfile();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="sidebar">

      {/* Logo */}
      <div className="sidebar-header">
        <img src={logo} alt="Logo" className="sidebar-logo" />
      </div>

      {/* Navigation */}
      <ul>
        <li>
          <NavLink to="/" end className={({ isActive }) => isActive ? "active" : ""}>
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/clients" end className={({ isActive }) => isActive ? "active" : ""}>
            Clients
          </NavLink>
        </li>
        <li>
          <NavLink to="/invoices" end className={({ isActive }) => isActive ? "active" : ""}>
            Invoices
          </NavLink>
        </li>
        <li>
          <NavLink to="/agreements" end className={({ isActive }) => isActive ? "active" : ""}>
            Agreements
          </NavLink>
        </li>
        <li>
          <NavLink to="/investigations" end className={({ isActive }) => isActive ? "active" : ""}>
            Investigations
          </NavLink>
        </li>
      </ul>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        {user ? (
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.username}</div>
              <div className="sidebar-user-role">{user.role}</div>
            </div>
          </div>
        ) : (
          <div className="sidebar-user">
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">Guest</div>
            </div>
          </div>
        )}

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}