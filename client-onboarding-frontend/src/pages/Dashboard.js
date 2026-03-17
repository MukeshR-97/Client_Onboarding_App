import { useEffect, useState } from "react";
import API from "../api/axios";
import Sidebar from "../components/Sidebar";
import { Box, Typography, Grid, Paper, Box as MuiBox } from "@mui/material";
import { keyframes } from "@emotion/react";
import PeopleIcon from "@mui/icons-material/People";
import DescriptionIcon from "@mui/icons-material/Description";
import ReceiptIcon from "@mui/icons-material/Receipt";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import SearchIcon from "@mui/icons-material/Search";

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_clients: 0,
    total_agreements: 0,
    total_invoices: 0,
    total_investigations: 0,
    pending_invoices: 0,
    settled_invoices: 0,
    pending_amount: 0,
    settled_amount: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [clientsRes, agreementsRes, invoicesRes, investigationsRes] =
          await Promise.all([
            API.get("clients/"),
            API.get("agreements/"),
            API.get("invoices/"),
            API.get("investigations/"),
          ]);

        const invoices = invoicesRes.data;

        const pendingInvoices = invoices.filter((inv) => inv.status === "PENDING");
        const settledInvoices = invoices.filter((inv) => inv.status === "SETTLED");

        const pendingAmount = pendingInvoices.reduce(
          (sum, inv) => sum + Number(inv.amount || 0),
          0
        );
        const settledAmount = settledInvoices.reduce(
          (sum, inv) => sum + Number(inv.amount || 0),
          0
        );

        setStats({
          total_clients: clientsRes.data.length,
          total_agreements: agreementsRes.data.length,
          total_invoices: invoices.length,
          total_investigations: investigationsRes.data.length,
          pending_invoices: pendingInvoices.length,
          settled_invoices: settledInvoices.length,
          pending_amount: pendingAmount,
          settled_amount: settledAmount,
        });
      } catch (err) {
        console.error(err);
      }
    };

    fetchStats();
  }, []);

  const fadeIn = keyframes`
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  `;

  const Card = ({ title, value, gradient, Icon }) => (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        borderRadius: 3,
        color: "#fff",
        background: gradient,
        border: "1px solid rgba(255, 255, 255, 0.3)",
        boxShadow: "0 4px 15px rgba(0, 0, 0, 0.1)",
        transition: "all 0.3s ease",
        animation: `${fadeIn} 0.6s ease forwards`,
        cursor: "default",
        "&:hover": {
          transform: "translateY(-6px) scale(1.05)",
          boxShadow: "0 15px 30px rgba(0,0,0,0.25)",
        },
      }}
    >
      <MuiBox sx={{ display: "flex", alignItems: "center", mb: 1 }}>
        <Icon sx={{ mr: 1.5, fontSize: 28, opacity: 0.85 }} />
        <Typography
          variant="subtitle1"
          sx={{ opacity: 0.95, fontWeight: 600, color: "#f0f4ff" }}
        >
          {title}
        </Typography>
      </MuiBox>

      <Typography
        variant="h3"
        sx={{
          fontWeight: 700,
          letterSpacing: "1px",
          userSelect: "text",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
        title={typeof value === "string" ? value : ""}
      >
        {value}
      </Typography>
    </Paper>
  );

  return (
    <Box sx={{ display: "flex", fontFamily: "'Poppins', sans-serif" }}>
      <Sidebar />

      <Box
        sx={{
          ml: "240px",
          width: "calc(100% - 240px)",
          p: { xs: 2, md: 4 },
          background: "linear-gradient(135deg, #f5f7fa, #e4ecf7)",
          minHeight: "100vh",
        }}
      >
        <Typography
          variant="h4"
          fontWeight={700}
          gutterBottom
          sx={{
            mb: 1,
            color: "#080e54",
            letterSpacing: "1px",
          }}
        >
          Dashboard Overview
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 4, maxWidth: 400 }}
        >
          {/* Overview of your business metrics at a glance. */}
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Total Clients"
              value={stats.total_clients}
              gradient="linear-gradient(135deg, #4facfe, #00f2fe)"
              Icon={PeopleIcon}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Total Agreements"
              value={stats.total_agreements}
              gradient="linear-gradient(135deg, #6a11cb, #2575fc)"
              Icon={DescriptionIcon}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Total Invoices"
              value={stats.total_invoices}
              gradient="linear-gradient(135deg, #00c6ff, #0072ff)"
              Icon={ReceiptIcon}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Pending Invoices"
              value={stats.pending_invoices}
              gradient="linear-gradient(135deg, #ff9966, #ff5e62)"
              Icon={HourglassEmptyIcon}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Settled Invoices"
              value={stats.settled_invoices}
              gradient="linear-gradient(135deg, #56ab2f, #a8e063)"
              Icon={CheckCircleOutlineIcon}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Pending Amount"
              value={`₹ ${stats.pending_amount.toLocaleString("en-IN")}`}
              gradient="linear-gradient(135deg, #ff9966, #7c0b0d)"
              Icon={MonetizationOnIcon}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Settled Amount"
              value={`₹ ${stats.settled_amount.toLocaleString("en-IN")}`}
              gradient="linear-gradient(135deg, #aba12f, #a8e063)"
              Icon={MonetizationOnIcon}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <Card
              title="Total Investigations"
              value={stats.total_investigations}
              gradient="linear-gradient(135deg, #f093fb, #f5576c)"
              Icon={SearchIcon}
            />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}