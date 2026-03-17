import { Card, Typography } from "@mui/material";

export default function DashboardCard({ title, value, color }) {
  return (
    <Card style={{ padding: "20px", margin: "10px", background: color, color: "#fff", transition: "transform 0.2s" }}
          className="dashboard-card"
          onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
      <Typography variant="h6">{title}</Typography>
      <Typography variant="h4">{value}</Typography>
    </Card>
  );
}