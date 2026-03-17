import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import logo from "../assets/logo.png";
import ilioslogo from "../assets/ilios-logo.png";
import "../styles.css";

export default function Register() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    role: "ACCOUNTS",
    password: "",
    password2: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (form.password !== form.password2) {
      setMessage("Passwords do not match");
      return;
    }

    try {
      await API.post("auth/register/", form);
      setMessage("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      console.error(err);
      if (err.response?.data) {
        setMessage("Registration failed. Check details.");
      } else {
        setMessage("Server error. Try again.");
      }
    }
  };

  return (
    <div className="auth-container">
      {/* LEFT IMAGE */}
      <div className="auth-image">
        <img src={logo} alt="Logo" className="logo-top-left-bg" />
        </div>

      {/* RIGHT FORM */}
      <div className="auth-form-wrapper">

        <form className="auth-form" onSubmit={handleRegister}>
          {/* LOGO ABOVE CARD TITLE */}
          <div className="logo-above-form">
            <img src={ilioslogo} alt="Logo" className="auth-logo" />
          </div>

          <h2>Create Account</h2>

          {message && <div className="message">{message}</div>}

          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <select name="role" value={form.role} onChange={handleChange}>
            <option value="ADMIN">Admin</option>
            <option value="MANAGEMENT">Management</option>
            <option value="COMPLIANCE">Compliance</option>
            <option value="ACCOUNTS">Accounts</option>
          </select>

          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(prev => !prev)}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          <div className="password-field">
            <input
              type={showPassword2 ? "text" : "password"}
              name="password2"
              placeholder="Confirm Password"
              value={form.password2}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword2(prev => !prev)}
            >
              {showPassword2 ? "🙈" : "👁️"}
            </button>
          </div>

          <button type="submit" className="btn-primary">
            Register
          </button>

          <p className="auth-link">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}