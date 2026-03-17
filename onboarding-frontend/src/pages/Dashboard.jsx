import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [clients, setClients] = useState([]);
  const [kyc, setKyc] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [investigations, setInvestigations] = useState([]);

  useEffect(() => {
    api.get("clients/").then(res => setClients(res.data));
    api.get("kyc/").then(res => setKyc(res.data));
    api.get("agreements/").then(res => setAgreements(res.data));
    api.get("investigations/").then(res => setInvestigations(res.data));
  }, []);

  const cards = [
    { title: "Clients", value: clients.length },
    { title: "KYC", value: kyc.length },
    { title: "Agreements", value: agreements.length },
    { title: "Investigations", value: investigations.length },
  ];

  return (
    <div className="page dashboard">
      <h1>Dashboard</h1>
      <div className="cards-grid">
        {cards.map(c => (
          <div key={c.title} className="card">
            <h3>{c.title}</h3>
            <p>{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}