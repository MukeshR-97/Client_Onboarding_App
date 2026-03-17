import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import KYC from "./pages/KYC";
import Agreements from "./pages/Agreements";
import Investigations from "./pages/Investigations";
import Login from "./pages/Login";
import Register from "./pages/Register";

function Protected({ children }) {
  const user = JSON.parse(localStorage.getItem("user"));
  return user ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Sidebar />
        <Topbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Protected><Dashboard /></Protected>} />
          <Route path="/clients" element={<Protected><Clients /></Protected>} />
          <Route path="/kyc" element={<Protected><KYC /></Protected>} />
          <Route path="/agreements" element={<Protected><Agreements /></Protected>} />
          <Route path="/investigations" element={<Protected><Investigations /></Protected>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}