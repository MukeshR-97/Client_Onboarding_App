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
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from "@mui/material";

import API from "../api/axios";
import Sidebar from "../components/Sidebar";

export default function AWSAccounts() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);

  /* DELETE DIALOG STATE */
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState(null);

  /* SNACKBAR */
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });

  const showNotification = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  /* FETCH ACCOUNTS */

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {

    try {

      const res = await API.get("aws-accounts/");

      const filtered = res.data.filter(
        (a) => a.client === Number(id)
      );

      setAccounts(filtered);

    } catch (err) {
      showNotification("Failed to load accounts", "error");
    }
  };

  /* ERROR HANDLER */

  const getErrorMessage = (err) => {

    if (!err.response) {
      return "Network error. Please check your connection.";
    }

    const { status, data } = err.response;

    if (status === 403) {
      return "You don't have permission to delete this account.";
    }

    if (status === 401) {
      return "Session expired. Please login again.";
    }

    if (data?.detail) {
      return data.detail;
    }

    return "Server error occurred.";
  };

  /* OPEN DELETE DIALOG */

  const openDeleteDialog = (account) => {
    setAccountToDelete(account);
    setDeleteDialogOpen(true);
  };

  /* CLOSE DELETE DIALOG */

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setAccountToDelete(null);
  };

  /* DELETE ACCOUNT */

  const confirmDelete = async () => {

    try {

      const res = await API.delete(`aws-accounts/${accountToDelete.id}/`);

      if (res.status === 200 || res.status === 204) {

        showNotification("Account deleted successfully", "success");

        fetchAccounts();
      }

    } catch (err) {

      showNotification(getErrorMessage(err), "error");

      return;
    }

    closeDeleteDialog();
  };

  return (
    <Box sx={{ display: "flex" }}>
      <Sidebar />

      <Box sx={{ ml: "240px", width: "100%", p: 4 }}>

        <Typography variant="h4" fontWeight={700}>
          AWS Accounts
        </Typography>

        <Paper sx={{ mt: 3 }}>

          <Table>

            <TableHead sx={{ background: "#080e54" }}>
              <TableRow>
                <TableCell sx={{ color: "#fff" }}>Account ID</TableCell>
                <TableCell sx={{ color: "#fff" }}>Account Name</TableCell>
                <TableCell sx={{ color: "#fff" }}>Region</TableCell>
                <TableCell sx={{ color: "#fff" }}>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>

              {accounts.map((acc) => (

                <TableRow key={acc.id} hover>

                  <TableCell
                    sx={{ cursor: "pointer", color: "#1976d2" }}
                    onClick={() => navigate(`/aws-cost/${acc.id}`)}
                  >
                    {acc.account_id}
                  </TableCell>

                  <TableCell>{acc.account_name}</TableCell>
                  <TableCell>{acc.region}</TableCell>

                  <TableCell>
                    <Button
                      color="error"
                      onClick={() => openDeleteDialog(acc)}
                    >
                      Delete
                    </Button>
                  </TableCell>

                </TableRow>

              ))}

            </TableBody>

          </Table>

        </Paper>

      </Box>

      {/* DELETE CONFIRM DIALOG */}

      <Dialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
      >

        <DialogTitle>Delete AWS Account</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this AWS account?
          </DialogContentText>
        </DialogContent>

        <DialogActions>

          <Button onClick={closeDeleteDialog}>
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={confirmDelete}
          >
            Delete
          </Button>

        </DialogActions>

      </Dialog>

      {/* SNACKBAR */}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >

        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>

      </Snackbar>

    </Box>
  );
}