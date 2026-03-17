// src/pages/KYC.jsx
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Modal from "../components/Modal";

export default function KYC() {
  const [kycList, setKycList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ client: "", document: null, completed: false });

  const fetchKyc = async () => {
    const res = await api.get("kyc/");
    setKycList(res.data);
  };

  useEffect(() => { fetchKyc(); }, []);

  const handleChange = (e) => {
    if (e.target.name === "document") setForm({ ...form, document: e.target.files[0] });
    else setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const data = new FormData();
    data.append("client", form.client);
    data.append("document", form.document);
    data.append("completed", form.completed);

    await api.post("kyc/", data, { headers: { "Content-Type": "multipart/form-data" } });
    setShowModal(false);
    fetchKyc();
  };

  return (
    <div className="page">
      <h1>KYC</h1>
      <button className="btn add-btn" onClick={() => setShowModal(true)}>+ Upload KYC</button>

      <table className="table">
        <thead><tr><th>Client</th><th>Status</th><th>Document</th></tr></thead>
        <tbody>
          {kycList.map(k => (
            <tr key={k.id}>
              <td>{k.client_name}</td>
              <td>{k.completed ? "Completed" : "Pending"}</td>
              <td>{k.document ? <a href={`http://127.0.0.1:8000${k.document}`} target="_blank">View</a> : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal visible={showModal} onClose={() => setShowModal(false)} title="Upload KYC">
        <select name="client" onChange={handleChange} required>
          <option value="">Select Client</option>
          {kycList.map(k => <option key={k.client} value={k.client}>{k.client_name}</option>)}
        </select>
        <input type="file" name="document" onChange={handleChange} />
        <label>
          <input type="checkbox" name="completed" onChange={e => setForm({ ...form, completed: e.target.checked })} />
          Completed
        </label>
        <button className="btn save-btn" onClick={handleSubmit}>Upload</button>
      </Modal>
    </div>
  );
}