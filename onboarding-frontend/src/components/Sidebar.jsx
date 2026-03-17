import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="sidebar">
      <h2>Onboarding Pro</h2>
      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/clients">Clients</Link>
        <Link to="/kyc">KYC</Link>
        <Link to="/agreements">Agreements</Link>
        <Link to="/investigations">Investigations</Link>
      </nav>
    </div>
  );
}