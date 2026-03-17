import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Select,
  MenuItem,
  FormControl,
  Grid,
  Tooltip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";

import API from "../api/axios";
import Sidebar from "../components/Sidebar";
import { keyframes } from "@emotion/react";

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [investigations, setInvestigations] = useState([]);
  const [awsAccounts, setAwsAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Add AWS Account modal state
  const [openAddAWS, setOpenAddAWS] = useState(false);
  const [newAWS, setNewAWS] = useState({
    account_name: "",
    account_id: "",
    access_key: "",
    secret_key: "",
    region: "us-east-1",
  });

  // Snackbar state
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => setSnackbar({ ...snackbar, open: false });

  // AWS Delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [awsToDelete, setAwsToDelete] = useState(null);

  const openDeleteDialog = (aws) => {
    setAwsToDelete(aws);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setAwsToDelete(null);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch logged-in user
        try {
          const userRes = await API.get("auth/profile/");
          setUser(userRes.data);
        } catch {
          console.warn("Could not fetch user info, role-based features disabled");
        }

        // Fetch client info
        const clientRes = await API.get(`clients/${id}/`);
        setClient(clientRes.data);

        // Fetch related data
        const [allInvoices, allAgreements, allInvestigations, allAWS] = await Promise.all([
          API.get(`invoices/`),
          API.get(`agreements/`),
          API.get(`investigations/`),
          API.get(`aws-accounts/`),
        ]);

        setInvoices(allInvoices.data.filter((inv) => inv.client === parseInt(id)));
        setAgreements(allAgreements.data.filter((a) => a.client === parseInt(id)));
        setInvestigations(allInvestigations.data.filter((n) => n.client === parseInt(id)));
        setAwsAccounts(allAWS.data.filter((acc) => acc.client === parseInt(id)));
      } catch (err) {
        if (err.response && err.response.status === 403) {
          showSnackbar("You don’t have access to view this client.", "error");
        } else {
          console.error(err);
          showSnackbar("Failed to load client data.", "error");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleStatusChange = async (invoiceId, newStatus) => {
    try {
      const res = await API.patch(`invoices/${invoiceId}/`, { status: newStatus });
      if (res && res.data) {
        setInvoices((prev) =>
          prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: newStatus } : inv))
        );
        showSnackbar("Invoice status updated", "success");
      }
    } catch (err) {
      if (err.response && err.response.status === 403) {
        showSnackbar("You don’t have access to update this invoice.", "error");
      } else {
        console.error(err);
        showSnackbar("Something went wrong while updating invoice.", "error");
      }
    }
  };

  const handleViewFile = (url) => {
    if (url) window.open(url, "_blank");
  };

  // Add AWS Account handlers
  const handleOpenAddAWS = () => setOpenAddAWS(true);
  const handleCloseAddAWS = () => setOpenAddAWS(false);
  const handleAWSChange = (e) => {
    const { name, value } = e.target;
    setNewAWS((prev) => ({ ...prev, [name]: value }));
  };
  const handleAddAWS = async () => {
    if (!user || !["ADMIN", "MANAGEMENT"].includes(user.role)) {
      showSnackbar("Only Admin or Management users can add AWS accounts.", "error");
      return;
    }
    if (!newAWS.account_name || !newAWS.account_id || !newAWS.access_key || !newAWS.secret_key) {
      showSnackbar("Please fill in all required fields!", "warning");
      return;
    }
    try {
      const res = await API.post(`aws-accounts/`, { ...newAWS, client: id });
      if (res && res.data) {
        setAwsAccounts((prev) => [...prev, res.data]);
        setNewAWS({ account_name: "", account_id: "", access_key: "", secret_key: "", region: "us-east-1" });
        handleCloseAddAWS();
        showSnackbar("AWS account added successfully", "success");
      }
    } catch (err) {
      if (err.response && err.response.status === 403) {
        showSnackbar("You don’t have access to perform this action.", "error");
      } else {
        console.error(err);
        showSnackbar("Something went wrong. Please try again.", "error");
      }
    }
  };

  const handleDeleteAWS = async () => {
    if (!user || !["ADMIN", "MANAGEMENT"].includes(user.role)) {
      showSnackbar("Only Admin or Management users can delete AWS accounts.", "error");
      closeDeleteDialog();
      return;
    }
    try {
      await API.delete(`aws-accounts/${awsToDelete.id}/`);
      setAwsAccounts((prev) => prev.filter((acc) => acc.id !== awsToDelete.id));
      showSnackbar("AWS account deleted successfully", "success");
    } catch (err) {
      if (err.response && err.response.status === 403) {
        showSnackbar("You don’t have access to delete this account.", "error");
      } else {
        console.error(err);
        showSnackbar("Failed to delete AWS account.", "error");
      }
    } finally {
      closeDeleteDialog();
    }
  };

  if (loading) return <CircularProgress sx={{ margin: "auto", display: "block" }} />;

  if (!client) return <Typography align="center">Client data not available</Typography>;

  const basicInfoFields = [
    { label: "GST Number", value: client.gst_number },
    { label: "Industry", value: client.industry },
    { label: "Cloud", value: client.cloud_type },
    { label: "Address", value: client.address },
    { label: "Management Email", value: client.management_email },
    { label: "Management Mobile", value: client.management_mobile },
    { label: "Accounts Email", value: client.accounts_email },
    { label: "Accounts Mobile", value: client.accounts_head_mobile },
    { label: "Discount %", value: client.discount_percentage ? client.discount_percentage + "%" : "-" },
    { label: "Managed Service %", value: client.managed_service_percentage ? client.managed_service_percentage + "%" : "-" },
    { label: "Onboard Date", value: client.onboard_date },
  ];

  const fadeIn = keyframes`
    from { opacity:0; transform:translateY(20px); }
    to { opacity:1; transform:translateY(0); }
  `;

  return (
    <Box sx={{ display: "flex", fontFamily: "'Poppins', sans-serif" }}>
      <Sidebar />
      <Box sx={{ ml: "240px", width: "calc(100% - 240px)", p: 3, background: "#f5f6fa", minHeight: "100vh" }}>
        <Typography variant="h4" fontWeight={700} gutterBottom sx={{ color: "#080e54", animation: `${fadeIn} 0.6s` }}>
          Client Details: {client.name || "-"}
        </Typography>

        {/* ================= BASIC INFO ================= */}
        <Paper sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: 4 }}>
          <Typography variant="h6" fontWeight={600} color="#080e54" gutterBottom>Basic Info</Typography>
          <Grid container spacing={3}>
            {basicInfoFields.map((field) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={field.label}>
                <Paper sx={{ p: 3, background: "linear-gradient(145deg,#e3f2fd,#ffffff)", borderRadius: 3, boxShadow: 2 }}>
                  <Typography variant="subtitle2" color="#1976d2">{field.label}</Typography>
                  <Typography fontWeight={500}>{field.value || "-"}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* ================= INVOICES ================= */}
        <Paper sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: 4 }}>
          <Typography variant="h6" fontWeight={600} color="#080e54" gutterBottom>Invoices</Typography>
          <Table size="small">
            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff" }}>Invoice Name</TableCell>
                <TableCell sx={{ color: "#fff" }}>Amount</TableCell>
                <TableCell sx={{ color: "#fff" }}>Status</TableCell>
                <TableCell sx={{ color: "#fff" }}>Document</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoices.length > 0 ? invoices.map((inv) => (
                <TableRow key={inv.id} hover>
                  <TableCell>{inv.invoice_name}</TableCell>
                  <TableCell>₹ {Number(inv.amount || 0).toLocaleString("en-IN")}</TableCell>
                  <TableCell>
                    <FormControl size="small" fullWidth>
                      <Select value={inv.status || "PENDING"} onChange={(e) => handleStatusChange(inv.id, e.target.value)}>
                        <MenuItem value="PENDING">PENDING</MenuItem>
                        <MenuItem value="SETTLED">SETTLED</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    {inv.invoice_document && <Button size="small" variant="outlined" onClick={() => handleViewFile(inv.invoice_document)}>View</Button>}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">No invoices found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>

        {/* ================= AGREEMENTS ================= */}
        <Paper sx={{ p: 3, mb: 4, borderRadius: 3, boxShadow: 4 }}>
          <Typography variant="h6" fontWeight={600} color="#080e54" gutterBottom>Agreements</Typography>
          <Table size="small">
            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff" }}>Effective Date</TableCell>
                <TableCell sx={{ color: "#fff" }}>Expiry Date</TableCell>
                <TableCell sx={{ color: "#fff" }}>Document</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {agreements.length > 0 ? agreements.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell>{a.effective_date}</TableCell>
                  <TableCell>{a.expiry_date}</TableCell>
                  <TableCell>
                    {a.document && <Button size="small" variant="outlined" onClick={() => handleViewFile(a.document)}>View</Button>}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={3} align="center">No agreements found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>

        {/* ================= INVESTIGATION NOTES ================= */}
        <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 4 }}>
          <Typography variant="h6" fontWeight={600} color="#080e54" gutterBottom>Investigation Notes</Typography>
          <Table size="small">
            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff" }}>Note</TableCell>
                <TableCell sx={{ color: "#fff" }}>Created By</TableCell>
                <TableCell sx={{ color: "#fff" }}>Created At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {investigations.length > 0 ? investigations.map((n) => (
                <TableRow key={n.id} hover>
                  <TableCell sx={{ maxWidth: 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    <Tooltip title={n.note} arrow><span>{n.note}</span></Tooltip>
                  </TableCell>
                  <TableCell>{n.created_by?.username || "-"}</TableCell>
                  <TableCell>{n.created_at}</TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={3} align="center">No investigation notes</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>

        {/* ================= AWS ACCOUNTS ================= */}
        <Paper sx={{ p: 3, mt: 4, borderRadius: 3, boxShadow: 4 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="h6" fontWeight={600} color="#080e54">AWS Accounts</Typography>
            <Button
              variant="contained"
              disableElevation
              onClick={handleOpenAddAWS}
              disabled={!user || !["ADMIN","MANAGEMENT"].includes(user.role)}
              sx={{
                backgroundColor: "#080e54",
                color: "#fff",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { backgroundColor: "#050a3a" },
              }}
            >
              Add AWS Account
            </Button>
          </Box>

          <Table size="small">
            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff" }}>Account Name</TableCell>
                <TableCell sx={{ color: "#fff" }}>Account ID</TableCell>
                <TableCell sx={{ color: "#fff" }}>Region</TableCell>
                <TableCell sx={{ color: "#fff" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {awsAccounts.length > 0 ? awsAccounts.map((acc) => (
                <TableRow key={acc.id} hover sx={{ cursor: "pointer" }}>
                  <TableCell onClick={() => navigate(`/aws-cost/${acc.id}`)}>{acc.account_name}</TableCell>
                  <TableCell onClick={() => navigate(`/aws-cost/${acc.id}`)}>{acc.account_id}</TableCell>
                  <TableCell onClick={() => navigate(`/aws-cost/${acc.id}`)}>{acc.region}</TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      color="error"
                      variant="outlined"
                      disabled={!user || !["ADMIN","MANAGEMENT"].includes(user.role)}
                      onClick={() => openDeleteDialog(acc)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">No AWS accounts</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>

        {/* ================= ADD AWS ACCOUNT MODAL ================= */}
        <Dialog open={openAddAWS} onClose={handleCloseAddAWS} fullWidth maxWidth="sm">
          <DialogTitle>Add AWS Account</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField label="Account Name" name="account_name" value={newAWS.account_name} onChange={handleAWSChange} fullWidth />
            <TextField label="Account ID" name="account_id" value={newAWS.account_id} onChange={handleAWSChange} fullWidth />
            <TextField label="Access Key" name="access_key" value={newAWS.access_key} onChange={handleAWSChange} fullWidth />
            <TextField label="Secret Key" name="secret_key" value={newAWS.secret_key} onChange={handleAWSChange} fullWidth />
            <TextField label="Region" name="region" value={newAWS.region} onChange={handleAWSChange} fullWidth />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddAWS}>Cancel</Button>
            <Button
              variant="contained"
              disableElevation
              onClick={handleAddAWS}
              sx={{
                backgroundColor: "#080e54",
                color: "#fff",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { backgroundColor: "#050a3a" },
              }}
            >
              Add
            </Button>
          </DialogActions>
        </Dialog>

        {/* ================= DELETE AWS CONFIRMATION ================= */}
        <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>Are you sure you want to delete AWS account "{awsToDelete?.account_name}"?</DialogContent>
          <DialogActions>
            <Button onClick={closeDeleteDialog}>Cancel</Button>
            <Button color="error" variant="contained" onClick={handleDeleteAWS}>Delete</Button>
          </DialogActions>
        </Dialog>

        {/* ================= SNACKBAR ================= */}
        <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
}