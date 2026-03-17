import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Button,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from "@mui/material";
import API from "../api/axios";
import Sidebar from "../components/Sidebar";
import { keyframes } from "@emotion/react";

export default function Invoices() {
  const [invoiceList, setInvoiceList] = useState([]);
  const [clients, setClients] = useState([]);
  const [clientId, setClientId] = useState("");
  const [invoiceName, setInvoiceName] = useState("");
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [amount, setAmount] = useState("");
  const [searchClient, setSearchClient] = useState("");

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  useEffect(() => {
    fetchInvoices();
    fetchClients();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await API.get("invoices/");
      setInvoiceList(res.data);
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to fetch invoices.", severity: "error" });
    }
  };

  const fetchClients = async () => {
    try {
      const res = await API.get("clients/");
      setClients(res.data);
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to fetch clients.", severity: "error" });
    }
  };

  const handleViewFile = (url) => {
    if (url) window.open(url, "_blank");
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!clientId || !invoiceName || !invoiceFile || !amount) {
      setSnackbar({ open: true, message: "Please fill all fields.", severity: "warning" });
      return;
    }

    const formData = new FormData();
    formData.append("client", clientId);
    formData.append("invoice_name", invoiceName);
    formData.append("invoice_document", invoiceFile);
    formData.append("amount", amount);
    formData.append("status", "PENDING");

    try {
      await API.post("invoices/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSnackbar({ open: true, message: "Invoice uploaded successfully.", severity: "success" });

      setClientId("");
      setInvoiceName("");
      setInvoiceFile(null);
      setAmount("");

      fetchInvoices();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Error uploading invoice.", severity: "error" });
    }
  };

  const openDeleteDialog = (invoice) => {
    setInvoiceToDelete(invoice);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setInvoiceToDelete(null);
    setDeleteDialogOpen(false);
  };

  const handleDelete = async () => {
    if (!invoiceToDelete) return;

    try {
      await API.delete(`invoices/${invoiceToDelete.id}/`);
      setInvoiceList((prev) => prev.filter((inv) => inv.id !== invoiceToDelete.id));
      setSnackbar({ open: true, message: "Invoice deleted successfully.", severity: "success" });
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Error deleting invoice.", severity: "error" });
    } finally {
      closeDeleteDialog();
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.patch(`invoices/${id}/`, { status: newStatus });
      setInvoiceList((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, status: newStatus } : inv))
      );
      setSnackbar({ open: true, message: "Status updated successfully.", severity: "success" });
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Error updating status.", severity: "error" });
    }
  };

  const filteredInvoices = invoiceList.filter((inv) => {
    const clientName = inv.client_name || (clients.find((c) => c.id === inv.client)?.name) || "";
    return clientName.toLowerCase().includes(searchClient.toLowerCase());
  });

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box
        sx={{
          ml: "240px",
          width: "calc(100% - 220px)",
          p: 3,
          background: "#f5f6fa",
          minHeight: "100vh",
        }}
      >
        <Typography variant="h4" fontWeight={700} color="#080e54" sx={{ mb: 2 }}>
          Invoice Management
        </Typography>

        {/* Upload Form */}
        <Paper
          sx={{
            p: 3,
            mb: 3,
            borderRadius: 2,
            boxShadow: 3,
            background: "#fff",
            animation: `${fadeIn} 0.6s ease-in-out`,
          }}
        >
          <Typography variant="h6" fontWeight={600} gutterBottom color="#080e54">
            Upload Invoice
          </Typography>

          <form onSubmit={handleUpload}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Client</InputLabel>
                  <Select
                    value={clientId}
                    label="Client"
                    onChange={(e) => setClientId(e.target.value)}
                    displayEmpty
                    sx={{ width: "100%", minWidth: "180px" }}
                  >
                    {clients.map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Invoice Name"
                  value={invoiceName}
                  onChange={(e) => setInvoiceName(e.target.value)}
                  fullWidth
                  size="small"
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  label="Amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  fullWidth
                  size="small"
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  type="file"
                  size="small"
                  fullWidth
                  onChange={(e) => setInvoiceFile(e.target.files[0])}
                  inputProps={{ accept: ".pdf,.doc,.docx,.xls,.xlsx" }}
                />
              </Grid>

              <Grid item xs={12} sm={1}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  sx={{
                    backgroundColor: "#080e54",
                    color: "#fff",
                    fontWeight: 600,
                    textTransform: "none",
                    "&:hover": { backgroundColor: "#050a3a" },
                  }}
                >
                  Upload
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>

        {/* Search */}
        <Box sx={{ mb: 2 }}>
          <TextField
            label="Search by Client Name"
            value={searchClient}
            onChange={(e) => setSearchClient(e.target.value)}
            fullWidth
            size="small"
          />
        </Box>

        {/* Table */}
        <Paper sx={{ p: 2, borderRadius: 2, boxShadow: 3, background: "#fff", overflowX: "auto" }}>
          <Table size="small">
            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Client</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Invoice Name</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Amount</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Document</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => {
                  const clientName = inv.client_name || (clients.find((c) => c.id === inv.client)?.name) || "";
                  return (
                    <TableRow key={inv.id} hover>
                      <TableCell>{clientName}</TableCell>
                      <TableCell>{inv.invoice_name}</TableCell>
                      <TableCell>₹ {Number(inv.amount).toLocaleString()}</TableCell>
                      <TableCell>
                        <FormControl size="small" fullWidth>
                          <Select
                            value={inv.status || "PENDING"}
                            onChange={(e) => handleStatusChange(inv.id, e.target.value)}
                          >
                            <MenuItem value="PENDING">PENDING</MenuItem>
                            <MenuItem value="SETTLED">SETTLED</MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        {inv.invoice_document && (
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleViewFile(inv.invoice_document)}
                          >
                            View
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button size="small" color="error" onClick={() => openDeleteDialog(inv)}>
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No invoices found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            Are you sure you want to delete the invoice for "{invoiceToDelete?.invoice_name}"?
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDeleteDialog}>Cancel</Button>
            <Button color="error" variant="contained" onClick={handleDelete}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: "100%" }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
}