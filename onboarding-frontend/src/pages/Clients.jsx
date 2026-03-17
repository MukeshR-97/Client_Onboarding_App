// src/pages/Clients.jsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Modal from "../components/Modal";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    gst_number: "",
    address: "",
    industry: "",
    cloud_type: "",
    management_mobile: "",
    accounts_head_mobile: "",
  });

  const fetchClients = async () => {
    try {
      const res = await api.get("clients/");
      setClients(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchClients(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      await api.post("clients/", form);
      setShowModal(false);
      fetchClients();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`clients/${id}/`);
      fetchClients();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page">
      <h1>Clients</h1>
      <button className="btn add-btn" onClick={() => setShowModal(true)}>+ Add Client</button>

      <div className="cards-grid">
        {clients.map(c => (
          <div key={c.id} className="card">
            <h3>{c.name}</h3>
            <p>GST: {c.gst_number}</p>
            <p>Industry: {c.industry}</p>
            <p>Cloud: {c.cloud_type}</p>
            <div className="card-actions">
              <button className="btn small" onClick={() => handleDelete(c.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <Modal visible={showModal} onClose={() => setShowModal(false)} title="Add Client">
        {["name","gst_number","address","industry","cloud_type","management_mobile","accounts_head_mobile"].map(f => (
          <input key={f} name={f} placeholder={f.replace("_", " ").toUpperCase()} value={form[f]} onChange={handleChange} />
        ))}
        <button className="btn save-btn" onClick={handleSubmit}>Save Client</button>
      </Modal>
    </div>
  );
}