// src/pages/Register.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

export default function Register() {
  const [form, setForm] = useState({ username: "", email: "", password: "", password2: "" });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post("auth/register/", form);
      navigate("/login");
    } catch (err) {
      setError("Registration failed");
    }
  };

  return (
    <div className="auth-page">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <input placeholder="Username" name="username" value={form.username} onChange={handleChange} required />
        <input placeholder="Email" name="email" value={form.email} onChange={handleChange} required />
        <input type="password" placeholder="Password" name="password" value={form.password} onChange={handleChange} required />
        <input type="password" placeholder="Confirm Password" name="password2" value={form.password2} onChange={handleChange} required />
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">Register</button>
      </form>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </div>
  );
}