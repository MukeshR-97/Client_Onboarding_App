import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Modal from "../components/Modal";

export default function Agreements() {
  const [agreements, setAgreements] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ client: "", document: null, version: 1, effective_date: "", expiry_date: "" });

  const fetchAgreements = async () => {
    const res = await api.get("agreements/");
    setAgreements(res.data);
  };

  useEffect(() => { fetchAgreements(); }, []);

  const handleChange = e => {
    if (e.target.name === "document") setForm({ ...form, document: e.target.files[0] });
    else setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const data = new FormData();
    Object.keys(form).forEach(k => data.append(k, form[k]));
    await api.post("agreements/", data, { headers: { "Content-Type": "multipart/form-data" } });
    setShowModal(false);
    fetchAgreements();
  };

  return (
    <div className="page">
      <h1>Agreements</h1>
      <button className="btn add-btn" onClick={() => setShowModal(true)}>+ Upload Agreement</button>

      <table className="table">
        <thead><tr><th>Client</th><th>Version</th><th>Document</th><th>Effective</th><th>Expiry</th></tr></thead>
        <tbody>
          {agreements.map(a => (
            <tr key={a.id}>
              <td>{a.client_name}</td>
              <td>{a.version}</td>
              <td>{a.document && <a href={`http://127.0.0.1:8000${a.document}`} target="_blank">View</a>}</td>
              <td>{a.effective_date}</td>
              <td>{a.expiry_date}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal visible={showModal} onClose={() => setShowModal(false)} title="Upload Agreement">
        <select name="client" onChange={handleChange} required>
          <option value="">Select Client</option>
          {agreements.map(a => <option key={a.client} value={a.client}>{a.client_name}</option>)}
        </select>
        <input type="file" name="document" onChange={handleChange} />
        <input type="number" name="version" placeholder="Version" onChange={handleChange} />
        <input type="date" name="effective_date" placeholder="Effective Date" onChange={handleChange} />
        <input type="date" name="expiry_date" placeholder="Expiry Date" onChange={handleChange} />
        <button className="btn save-btn" onClick={handleSubmit}>Upload</button>
      </Modal>
    </div>
  );
}