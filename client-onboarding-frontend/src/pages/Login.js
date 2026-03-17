import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";
import logo from "../assets/logo.png"; 
import ilioslogo from "../assets/ilios-logo.png";
import "../styles.css";

export default function Login() {
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await API.post("auth/login/", form);
      localStorage.setItem("access_token", res.data.access);
      localStorage.setItem("refresh_token", res.data.refresh);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid username or password");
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

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* LOGO ABOVE CARD TITLE */}
          <div className="logo-above-form">
            <img src={ilioslogo} alt="Logo" className="auth-logo" />
          </div>

          <h2>Welcome Back</h2>

          {error && <div className="error">{error}</div>}

          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />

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
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          <button type="submit" className="btn-primary">
            Login
          </button>

          <p className="auth-link">
            Don’t have an account? <Link to="/register">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}