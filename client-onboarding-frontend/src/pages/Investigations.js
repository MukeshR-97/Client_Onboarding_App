import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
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
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from "@mui/material";
import API from "../api/axios";
import Sidebar from "../components/Sidebar";
import { keyframes } from "@mui/system";

export default function Investigations() {
  const [investigations, setInvestigations] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [note, setNote] = useState("");
  const [searchClient, setSearchClient] = useState("");

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [invToDelete, setInvToDelete] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const fadeIn = keyframes`
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  `;

  // Fetch investigations
  const fetchInvestigations = async () => {
    try {
      const res = await API.get("investigations/");
      setInvestigations(res.data);
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to load investigations.", severity: "error" });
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
    fetchInvestigations();
    fetchClients();
  }, []);

  // Get client name by ID
  const getClientName = (clientId) => {
    const client = clients.find((c) => c.id === clientId);
    return client ? client.name : "Unknown Client";
  };

  // Add investigation note
  const handleAdd = async () => {
    if (!selectedClient || !note.trim()) {
      setSnackbar({ open: true, message: "Please select a client and enter a note.", severity: "warning" });
      return;
    }

    try {
      await API.post("investigations/", {
        client: selectedClient,
        note: note.trim(),
      });

      setSelectedClient("");
      setNote("");
      setSnackbar({ open: true, message: "Investigation note added successfully.", severity: "success" });
      fetchInvestigations();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Error adding investigation note.", severity: "error" });
    }
  };

  // Open delete confirmation dialog
  const openDeleteDialog = (inv) => {
    setInvToDelete(inv);
    setDeleteDialogOpen(true);
  };

  // Close delete dialog
  const closeDeleteDialog = () => {
    setInvToDelete(null);
    setDeleteDialogOpen(false);
  };

  // Delete investigation
  const handleDelete = async () => {
    if (!invToDelete) return;

    try {
      await API.delete(`investigations/${invToDelete.id}/`);
      setSnackbar({ open: true, message: "Investigation deleted successfully.", severity: "success" });
      fetchInvestigations();
    } catch (err) {
      console.error(err);
      setSnackbar({ open: true, message: "Failed to delete investigation.", severity: "error" });
    } finally {
      closeDeleteDialog();
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Filter investigations by client name
  const filteredInvestigations = investigations.filter((inv) => {
    const clientName = getClientName(inv.client);
    return clientName.toLowerCase().includes(searchClient.toLowerCase());
  });

  return (
    <Box sx={{ display: "flex", fontFamily: "Roboto, sans-serif" }}>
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
        <Typography
          variant="h4"
          fontWeight={700}
          color="#080e54"
          sx={{ mb: 3, letterSpacing: "1px" }}
        >
          Investigation Management
        </Typography>

        {/* Add Note Form */}
        <Paper
          sx={{
            p: 3,
            mb: 4,
            borderRadius: 3,
            boxShadow: 3,
            animation: `${fadeIn} 0.6s ease-in-out`,
          }}
        >
          <Typography variant="h6" gutterBottom color="#080e54">
            Add Investigation Note
          </Typography>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center" }}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Client</InputLabel>
              <Select
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                required
                sx={{
                  "& .MuiSelect-select": { backgroundColor: "#fff" },
                }}
              >
                {clients.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              multiline
              rows={2}
              sx={{ flex: 1, minWidth: 250 }}
              required
            />

            <Button
              variant="contained"
              onClick={handleAdd}
              sx={{
                height: "56px",
                backgroundColor: "#080e54",
                color: "#fff",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": { backgroundColor: "#080e54" },
              }}
            >
              Add
            </Button>
          </Box>
        </Paper>

        {/* Search Bar */}
        <Box sx={{ mb: 3 }}>
          <TextField
            label="Search by Client Name"
            value={searchClient}
            onChange={(e) => setSearchClient(e.target.value)}
            fullWidth
            size="small"
          />
        </Box>

        {/* Investigations Table */}
        <Paper sx={{ p: 2, borderRadius: 3, boxShadow: 3 }}>
          <Table>
            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff", fontWeight: 600, py: 1 }}>Client</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600, py: 1 }}>Note</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600, py: 1 }}>Created</TableCell>
                <TableCell sx={{ color: "#fff", fontWeight: 600, py: 1 }}>Action</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredInvestigations.map((inv) => (
                <TableRow key={inv.id} hover>
                  <TableCell>{getClientName(inv.client)}</TableCell>
                  <TableCell
                    sx={{
                      maxWidth: 300,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Tooltip title={inv.note} arrow>
                      <span>{inv.note}</span>
                    </Tooltip>
                  </TableCell>
                  <TableCell>{new Date(inv.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      sx={{ textTransform: "none", fontWeight: 500, "&:hover": { backgroundColor: "#b71c1c" } }}
                      onClick={() => openDeleteDialog(inv)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}

              {filteredInvestigations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No investigations found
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
            Are you sure you want to delete the investigation for "{getClientName(invToDelete?.client)}"?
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