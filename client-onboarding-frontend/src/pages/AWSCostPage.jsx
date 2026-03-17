import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  TextField,
  Tooltip,
  CircularProgress,
  Switch,
  FormControlLabel,
  Stack,
  Card,
  CardContent,
  IconButton,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import Sidebar from "../components/Sidebar";
import API from "../api/axios";
import DownloadIcon from "@mui/icons-material/Download";
import * as XLSX from "xlsx";

export default function AWSCostPage() {
  const { accountId } = useParams();
  const navigate = useNavigate();

  const [month, setMonth] = useState("");
  const [services, setServices] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [client, setClient] = useState(null);
  const [includeGST, setIncludeGST] = useState(false);

  const [currency, setCurrency] = useState("USD"); // USD or INR
  const [inrRate, setInrRate] = useState(83); // default USD→INR rate

  /* ---------------- FETCH CLIENT ---------------- */
  const fetchClient = async () => {
    try {
      const accRes = await API.get(`aws-accounts/${accountId}/`);
      const clientId = accRes.data.client;
      const clientRes = await API.get(`clients/${clientId}/`);
      setClient(clientRes.data);
    } catch (err) {
      console.error("Client fetch error:", err);
    }
  };

  useEffect(() => {
    fetchClient();
  }, [accountId]);

  /* ---------------- FETCH COST ---------------- */
  const fetchCost = async () => {
    if (!month) return;
    setLoading(true);
    try {
      const res = await API.get(
        `aws-accounts/${accountId}/monthly_cost/?month=${month}`
      );
      setServices(res.data.services || []);
      setTotal(res.data.total_cost || 0);
    } catch (err) {
      console.error(err);
      setServices([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- INVOICE CALCULATIONS ---------------- */
  const managedServicePercentage = Number(client?.managed_service_percentage) || 0;
  const discountPercentage = Number(client?.discount_percentage) || 0;

  const managedService = total * (managedServicePercentage / 100);
  const subtotal = total + managedService;
  const discount = subtotal * (discountPercentage / 100);
  const afterDiscount = subtotal - discount;
  const gstAmount = includeGST ? afterDiscount * 0.18 : 0;
  const finalTotal = afterDiscount + gstAmount;

  /* ---------------- CURRENCY CONVERSION ---------------- */
  const convertCurrency = (value) =>
    currency === "INR" ? value * inrRate : value;

  /* ---------------- ANIMATION ---------------- */
  const fadeIn = keyframes`
    from { opacity:0; transform:translateY(20px); }
    to { opacity:1; transform:translateY(0); }
  `;

  const hoverCard = {
    transition: "all 0.3s ease",
    "&:hover": {
      transform: "translateY(-5px)",
      boxShadow: 8,
    },
  };

  /* ---------------- CARD DATA ---------------- */
  const invoiceItems = [
    { label: "AWS Cost", value: convertCurrency(total.toFixed(2)) },
    {
      label: `Managed Service (${managedServicePercentage}%)`,
      value: convertCurrency(managedService.toFixed(2)),
    },
    { label: "Subtotal", value: convertCurrency(subtotal.toFixed(2)) },
    { label: `Discount (${discountPercentage}%)`, value: convertCurrency(discount.toFixed(2)) },
    { label: "After Discount", value: convertCurrency(afterDiscount.toFixed(2)) },
    { label: "GST 18%", value: convertCurrency(gstAmount.toFixed(2)), show: includeGST },
    { label: "Final Total", value: convertCurrency(finalTotal.toFixed(2)), isFinal: true },
  ];

  const maxValue = Math.max(...invoiceItems.filter(i => i.show !== false).map(i => Number(i.value)), 1);

  /* ---------------- EXPORT EXCEL ---------------- */
  const exportExcel = () => {
    const wb = XLSX.utils.book_new();
    const wsData = [
      ["Invoice Item", `Amount (${currency})`],
      ...invoiceItems
        .filter((item) => item.show !== false)
        .map((item) => [item.label, item.value]),
      ["", ""],
      ["Service", `Cost (${currency})`],
      ...services.map(s => [s.service, convertCurrency(Number(s.cost).toFixed(2))])
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, "AWS Invoice");
    XLSX.writeFile(wb, `AWS_Cost_${month}.xlsx`);
  };

  return (
    <Box sx={{ display: "flex", fontFamily: "'Poppins', sans-serif", background: "#ffffff", minHeight: "100vh" }}>
      <Sidebar />

      <Box
        sx={{
          ml: { xs: 0, md: "240px" },
          width: { xs: "100%", md: `calc(100% - 240px)` },
          p: { xs: 2, md: 4 },
          color: "#080e54",
        }}
      >
        {/* HEADER */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
            flexWrap: "wrap",
            gap: 2,
            animation: `${fadeIn} 0.6s`,
          }}
        >
          <Typography variant="h4" fontWeight={700}>
            AWS Monthly Cost
          </Typography>
          <Button
            variant="outlined"
            onClick={() => navigate(-1)}
            sx={{
              color: "#080e54",
              borderColor: "#080e54",
              fontWeight: 600,
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1,
              "&:hover": {
                backgroundColor: "#080e54",
                color: "#fff",
              },
            }}
          >
            ← Back
          </Button>
        </Box>

        {/* MONTH SELECT */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems="center"
          mb={3}
          flexWrap="wrap"
        >
          <TextField
            type="month"
            label="Select Month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            sx={{
              minWidth: 220,
              input: { color: "#080e54", background: "#f0f4f8", borderRadius: 1, px: 1 },
              label: { color: "#080e54" },
              fieldset: { borderColor: "#080e54" },
              "&:hover fieldset": { borderColor: "#1976d2" },
            }}
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="contained"
            onClick={fetchCost}
            disabled={!month || loading}
            sx={{
              height: 56,
              backgroundColor: "#080e54",
              fontWeight: 600,
              textTransform: "none",
              minWidth: 120,
              "&:hover": { backgroundColor: "#0D47A1" },
            }}
          >
            {loading ? <CircularProgress size={24} sx={{ color: "#fff" }} /> : "Get Cost"}
          </Button>
        </Stack>

        {/* GST + Currency + Download */}
        <Box sx={{ display: "flex", alignItems: "center", mb: 2, gap: 2, flexWrap: "wrap" }}>
          <FormControlLabel
            control={<Switch checked={includeGST} onChange={(e) => setIncludeGST(e.target.checked)} />}
            label="Include GST 18%"
          />
          <TextField
            type="number"
            label="INR Rate / USD"
            value={inrRate}
            onChange={(e) => setInrRate(Number(e.target.value))}
            size="small"
            sx={{ maxWidth: 150 }}
          />
          <FormControlLabel
            control={<Switch checked={currency === "INR"} onChange={(e) => setCurrency(e.target.checked ? "INR" : "USD")} />}
            label={`Currency: ${currency}`}
          />
          <Tooltip title="Download Invoice Excel">
            <IconButton onClick={exportExcel} sx={{ color: "#080e54", "&:hover": { color: "#1976d2" } }}>
              <DownloadIcon fontSize="large" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* INVOICE CARDS */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2,1fr)", md: "repeat(4,1fr)" },
            gap: 2,
            mb: 3,
          }}
        >
          {invoiceItems.map((item, idx) => item.show !== false && (
            <InvoiceCard key={idx} item={item} maxValue={maxValue} hoverCard={hoverCard} currency={currency} />
          ))}
        </Box>

        {/* SERVICES TABLE */}
        <Paper sx={{ overflowX: "auto", borderRadius: 3, boxShadow: 3 }}>
          <Table stickyHeader>
            <TableHead sx={{ backgroundColor: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#080e54", fontWeight: 800 }}>Service</TableCell>
                <TableCell sx={{ color: "#080e54", fontWeight: 800 }}>Cost ({currency})</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {services.length > 0 ? (
                services.map((s, index) => (
                  <TableRow key={index} hover sx={{ "&:hover": { backgroundColor: "#e0e7ff" } }}>
                    <Tooltip title={s.service}>
                      <TableCell sx={{ color: "#080e54" }}>{s.service}</TableCell>
                    </Tooltip>
                    <TableCell sx={{ color: "#080e54" }}>
                      {currency === "INR"
                        ? `₹${(Number(s.cost) * inrRate).toLocaleString()}`
                        : `$${Number(s.cost).toFixed(2)}`}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} align="center" sx={{ py: 4, color: "#080e54" }}>
                    No cost data found
                  </TableCell>
                </TableRow>
              )}
              {services.length > 0 && (
                <TableRow sx={{ backgroundColor: "#f0f4f8", fontWeight: 700 }}>
                  <TableCell>Total</TableCell>
                  <TableCell>
                    {currency === "INR" ? `₹${(total * inrRate).toLocaleString()}` : `$${total.toFixed(2)}`}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      </Box>
    </Box>
  );
}

function InvoiceCard({ item, maxValue, hoverCard, currency }) {
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    const widthPercent = (Number(item.value) / maxValue) * 100;
    setTimeout(() => setBarWidth(widthPercent), 100);
  }, [item.value, maxValue]);

  return (
    <Card
      sx={{
        p: 1,
        borderRadius: 2,
        background: item.isFinal ? "#080e54" : "linear-gradient(135deg, #e0f0ff 0%, #f0f4f8 100%)",
        color: item.isFinal ? "#fff" : "#080e54",
        position: "relative",
        overflow: "hidden",
        ...hoverCard,
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 600, mb: 0.5 }}>
          {item.label}
        </Typography>
        <Typography sx={{ fontSize: 16, fontWeight: 700 }}>
          {currency === "INR" ? `₹${Number(item.value).toLocaleString()}` : `$${item.value}`}
        </Typography>
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            height: 5,
            width: `${barWidth}%`,
            backgroundColor: "#080e54",
            borderRadius: "0 5px 0 0",
            transition: "width 1s ease-in-out",
          }}
        />
      </CardContent>
    </Card>
  );
}