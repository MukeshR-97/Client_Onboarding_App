import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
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

export default function Agreements() {
  const [agreements, setAgreements] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [file, setFile] = useState(null);
  const [effectiveDate, setEffectiveDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [searchClient, setSearchClient] = useState("");

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [agreementToDelete, setAgreementToDelete] = useState(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Fade-in animation
  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  // Fetch agreements
  const fetchAgreements = async () => {
    try {
      const res = await API.get("agreements/");
      setAgreements(res.data);
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to load agreements.", severity: "error" });
    }
  };

  // Fetch clients
  const fetchClients = async () => {
    try {
      const res = await API.get("clients/");
      setClients(res.data);
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to load clients.", severity: "error" });
    }
  };

  useEffect(() => {
    fetchAgreements();
    fetchClients();
  }, []);

  // Get client name by id
  const getClientName = (clientId) => {
    const client = clients.find((c) => c.id === clientId);
    return client ? client.name : "Unknown Client";
  };

  // Upload agreement
  const handleUpload = async () => {
    if (!selectedClient || !file || !effectiveDate || !expiryDate) {
      setSnackbar({ open: true, message: "Please fill all fields.", severity: "warning" });
      return;
    }

    const formData = new FormData();
    formData.append("client", selectedClient);
    formData.append("document", file);
    formData.append("effective_date", effectiveDate);
    formData.append("expiry_date", expiryDate);

    try {
      await API.post("agreements/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSnackbar({ open: true, message: "Agreement uploaded successfully.", severity: "success" });
      setSelectedClient("");
      setFile(null);
      setEffectiveDate("");
      setExpiryDate("");
      fetchAgreements();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Error uploading agreement.", severity: "error" });
    }
  };

  // Open delete dialog
  const openDeleteDialog = (agreement) => {
    setAgreementToDelete(agreement);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setAgreementToDelete(null);
    setDeleteDialogOpen(false);
  };

  // Delete agreement
  const handleDelete = async () => {
    if (!agreementToDelete) return;

    try {
      await API.delete(`agreements/${agreementToDelete.id}/`);
      setSnackbar({ open: true, message: "Agreement deleted successfully.", severity: "success" });
      fetchAgreements();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to delete agreement.", severity: "error" });
    } finally {
      closeDeleteDialog();
    }
  };

  const handleViewFile = (fileUrl) => {
    if (!fileUrl) return;
    window.open(fileUrl, "_blank");
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Filter agreements by client name
  const filteredAgreements = agreements.filter((a) =>
    getClientName(a.client).toLowerCase().includes(searchClient.toLowerCase())
  );

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />
      <Box
        sx={{
          ml: "240px",
          width: "calc(100% - 240px)",
          p: 3,
          background: "#f5f6fa",
          minHeight: "100vh",
        }}
      >
        <Typography variant="h4" fontWeight={700} color="#080e54" sx={{ mb: 2 }}>
          Agreements Management
        </Typography>

        {/* Upload Form */}
        <Paper sx={{ p: 3, mb: 4, borderRadius: 2, boxShadow: 3, animation: `${fadeIn} 0.6s ease-in-out`, background: "#fff" }}>
          <Typography variant="h6" fontWeight={600} gutterBottom color="#080e54">
            Upload New Agreement
          </Typography>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <FormControl sx={{ minWidth: 200 }} size="small">
              <InputLabel>Client</InputLabel>
              <Select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                sx={{ width: 240 }}
              >
                {clients.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              type="date"
              label="Effective Date"
              InputLabelProps={{ shrink: true }}
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              size="small"
            />
            <TextField
              type="date"
              label="Expiry Date"
              InputLabelProps={{ shrink: true }}
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              size="small"
            />

            <Button
              variant="contained"
              component="label"
              sx={{ height: 40, backgroundColor: "#080e54", color: "#fff" }}
            >
              {file ? file.name : "Upload PDF"}
              <input type="file" hidden accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} />
            </Button>

            <Button
              variant="contained"
              onClick={handleUpload}
              sx={{ height: 40, backgroundColor: "#080e54", color: "#fff" }}
            >
              Upload
            </Button>
          </Box>
        </Paper>

        {/* Search */}
        <TextField
          label="Search by Client Name"
          value={searchClient}
          onChange={(e) => setSearchClient(e.target.value)}
          fullWidth
          size="small"
          sx={{ mb: 2 }}
        />

        {/* Agreements Table */}
        <Paper sx={{ p: 2, borderRadius: 2, boxShadow: 3, background: "#fff" }}>
          <Table>
            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Client</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Effective</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Expiry</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Document</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAgreements.length > 0 ? filteredAgreements.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell>{getClientName(a.client)}</TableCell>
                  <TableCell>{a.effective_date}</TableCell>
                  <TableCell>{a.expiry_date}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => handleViewFile(a.document)} sx={{ backgroundColor: "#080e54", color: "#fff" }}>
                      View PDF
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Button variant="contained" color="error" size="small" onClick={() => openDeleteDialog(a)}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} align="center">No agreements found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            Are you sure you want to delete the agreement for "{getClientName(agreementToDelete?.client)}"?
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