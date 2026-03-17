import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export default function MainLayout({ children }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div
        style={{
          marginLeft: 250,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#f5f7fa",
        }}
      >
        <Topbar />
        <main style={{ flex: 1, padding: "30px", overflowY: "auto" }}>
          {children}
        </main>
      </div>
    </div>
  );
}