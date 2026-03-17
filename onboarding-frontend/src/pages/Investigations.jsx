import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Modal from "../components/Modal";

export default function Investigations() {
  const [notes, setNotes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ client: "", note: "" });

  const fetchNotes = async () => {
    const res = await api.get("investigations/");
    setNotes(res.data);
  };

  useEffect(() => { fetchNotes(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    await api.post("investigations/", form);
    setShowModal(false);
    fetchNotes();
  };

  return (
    <div className="page">
      <h1>Investigations</h1>
      <button className="btn add-btn" onClick={() => setShowModal(true)}>+ Add Note</button>

      <table className="table">
        <thead><tr><th>Client</th><th>Note</th><th>Created By</th><th>Date</th></tr></thead>
        <tbody>
          {notes.map(n => (
            <tr key={n.id}>
              <td>{n.client_name}</td>
              <td>{n.note}</td>
              <td>{n.created_by_username}</td>
              <td>{new Date(n.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal visible={showModal} onClose={() => setShowModal(false)} title="Add Investigation Note">
        <select name="client" onChange={handleChange}>
          <option value="">Select Client</option>
          {notes.map(n => <option key={n.client} value={n.client}>{n.client_name}</option>)}
        </select>
        <textarea name="note" placeholder="Enter note" onChange={handleChange}></textarea>
        <button className="btn save-btn" onClick={handleSubmit}>Save Note</button>
      </Modal>
    </div>
  );
}