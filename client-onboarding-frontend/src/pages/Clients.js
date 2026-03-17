import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
IconButton,
Menu,
Snackbar,
Alert,
Dialog,
DialogTitle,
DialogContent,
DialogContentText,
DialogActions
} from "@mui/material";

import MoreVertIcon from "@mui/icons-material/MoreVert";
import API from "../api/axios";
import Sidebar from "../components/Sidebar";
import { keyframes } from "@emotion/react";

export default function Clients() {

const navigate = useNavigate();

const [clients, setClients] = useState([]);
const [searchClient, setSearchClient] = useState("");
const [editingId, setEditingId] = useState(null);

const [menuAnchor, setMenuAnchor] = useState(null);
const [selectedClient, setSelectedClient] = useState(null);

const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
const [clientToDelete, setClientToDelete] = useState(null);

const [snackbar, setSnackbar] = useState({
open:false,
message:"",
severity:"success"
});

const showNotification = (message,severity="success")=>{
setSnackbar({
open:true,
message,
severity
});
};

const handleCloseSnackbar = ()=>{
setSnackbar({...snackbar,open:false});
};

const [form, setForm] = useState({
name: "",
gst_number: "",
address: "",
industry: "IT",
cloud_type: "AWS",
management_mobile: "",
management_email: "",
accounts_head_mobile: "",
accounts_email: "",
discount_percentage: "",
managed_service_percentage: "",
});

const industries = [
"IT",
"FINANCE",
"HEALTHCARE",
"EDUCATION",
"Govt",
"RETAIL",
"OTHER",
];

const clouds = ["AWS", "AZURE", "GCP"];

/* FETCH CLIENTS */

const fetchClients = async () => {
try {
const res = await API.get("clients/");
setClients(res.data);
} catch (err) {
showNotification("Failed to load clients","error");
}
};

useEffect(() => {
fetchClients();
}, []);

const handleChange = (e) => {
setForm({ ...form, [e.target.name]: e.target.value });
};

const resetForm = () => {
setForm({
name: "",
gst_number: "",
address: "",
industry: "IT",
cloud_type: "AWS",
management_mobile: "",
management_email: "",
accounts_head_mobile: "",
accounts_email: "",
discount_percentage: "",
managed_service_percentage: "",
});
setEditingId(null);
};

/* ERROR HANDLER */

const getErrorMessage = (err) => {

if (!err.response) return "Network error.";

const { status, data } = err.response;

if (status === 403) return "You don't have permission to delete this client.";
if (status === 401) return "Unauthorized. Please login again.";

if (status === 400 && typeof data === "object") {

let messages = [];

Object.keys(data).forEach((field) => {

if (Array.isArray(data[field])) {
messages.push(`${field}: ${data[field].join(", ")}`);
} else {
messages.push(`${field}: ${data[field]}`);
}

});

return messages.join(" | ");
}

if (data?.detail) return data.detail;

return "Unexpected server error.";
};

/* ADD CLIENT */

const handleAdd = async () => {

try {

if (!form.name || !form.gst_number) {
showNotification("Please fill required fields","warning");
return;
}

await API.post("clients/", form);

showNotification("Client added successfully");

resetForm();
fetchClients();

} catch (err) {

showNotification(getErrorMessage(err),"error");

}
};

/* UPDATE CLIENT */

const handleUpdate = async () => {

try {

await API.put(`clients/${editingId}/`, form);

showNotification("Client updated successfully");

resetForm();
fetchClients();

} catch (err) {

showNotification(getErrorMessage(err),"error");

}
};

/* EDIT */

const handleEdit = (client) => {

setEditingId(client.id);

setForm({
name: client.name,
gst_number: client.gst_number,
address: client.address,
industry: client.industry,
cloud_type: client.cloud_type,
management_mobile: client.management_mobile,
management_email: client.management_email,
accounts_head_mobile: client.accounts_head_mobile,
accounts_email: client.accounts_email,
discount_percentage: client.discount_percentage,
managed_service_percentage: client.managed_service_percentage,
});

window.scrollTo({ top: 0, behavior: "smooth" });
};

/* DELETE DIALOG */

const openDeleteDialog = (client) => {
setClientToDelete(client);
setDeleteDialogOpen(true);
};

const closeDeleteDialog = () => {
setDeleteDialogOpen(false);
setClientToDelete(null);
};

/* CONFIRM DELETE */

const confirmDelete = async () => {

try {

const res = await API.delete(`clients/${clientToDelete.id}/`);

if(res.status === 200 || res.status === 204){

showNotification("Client deleted successfully","success");
fetchClients();
closeDeleteDialog();

}

}catch(err){

showNotification(getErrorMessage(err),"error");

}
};

/* NAVIGATION */

const handleRowClick = (id) => {
navigate(`/clients/${id}`);
};

/* FILTER */

const filteredClients = clients.filter((c) =>
[c.name, c.gst_number, c.management_email]
.join(" ")
.toLowerCase()
.includes(searchClient.toLowerCase())
);

/* MENU */

const handleMenuOpen = (event, client) => {
event.stopPropagation();
setMenuAnchor(event.currentTarget);
setSelectedClient(client);
};

const handleMenuClose = () => {
setMenuAnchor(null);
setSelectedClient(null);
};

/* ANIMATION */

const fadeIn = keyframes`from{
opacity:0;
transform:translateY(20px);
}
to{
opacity:1;
transform:translateY(0);
}`;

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

<Box sx={{ display: "flex", justifyContent: "space-between" }}>

<Typography variant="h4" fontWeight={700} sx={{ mb: 4, color: "#080e54" }}>
Clients Management </Typography>

<TextField
placeholder="Search client"
size="small"
value={searchClient}
onChange={(e) => setSearchClient(e.target.value)}
sx={{ width: "250px" }}
/>

</Box>

{/* FORM */}

<Paper
sx={{
p: 3,
mb: 4,
borderRadius: 2,
boxShadow: 3,
animation: `${fadeIn} 0.6s ease forwards`,
}}

>

<Typography variant="h6" gutterBottom>
{editingId ? "Edit Client" : "Add New Client"}
</Typography>

<Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>

<TextField label="Client Name" name="name" value={form.name} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="GST Number" name="gst_number" value={form.gst_number} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="Address" name="address" value={form.address} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="Management Mobile" name="management_mobile" value={form.management_mobile} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="Management Email" name="management_email" value={form.management_email} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="Accounts Mobile" name="accounts_head_mobile" value={form.accounts_head_mobile} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="Accounts Email" name="accounts_email" value={form.accounts_email} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="Discount (%)" name="discount_percentage" type="number" value={form.discount_percentage} onChange={handleChange} sx={{ minWidth: 200 }} />

<TextField label="Managed Service (%)" name="managed_service_percentage" type="number" value={form.managed_service_percentage} onChange={handleChange} sx={{ minWidth: 200 }} />

<FormControl sx={{ minWidth: 150 }}> <InputLabel>Industry</InputLabel> <Select name="industry" value={form.industry} onChange={handleChange}>
{industries.map((i) => (

<MenuItem key={i} value={i}>{i}</MenuItem>
))}
</Select>
</FormControl>

<FormControl sx={{ minWidth: 150 }}> <InputLabel>Cloud Type</InputLabel> <Select name="cloud_type" value={form.cloud_type} onChange={handleChange}>
{clouds.map((c) => (

<MenuItem key={c} value={c}>{c}</MenuItem>
))}
</Select>
</FormControl>

{editingId ? (
<>
<Button variant="contained" onClick={handleUpdate} sx={{ height: "56px", background: "#080e54" }}>
Update Client </Button>

<Button variant="outlined" onClick={resetForm} sx={{ height: "56px" }}>
Cancel </Button>
</>
) : (
<Button variant="contained" onClick={handleAdd} sx={{ height: "56px", background: "#080e54" }}>
Add Client </Button>
)}

</Box>
</Paper>

{/* TABLE */}

<Paper sx={{ p: 2, borderRadius: 2, boxShadow: 3 }}>

<Table>

<TableHead sx={{ backgroundColor: "#080e54" }}> <TableRow>
<TableCell sx={{ color: "#fff" }}>Name</TableCell>
<TableCell sx={{ color: "#fff" }}>GST</TableCell>
<TableCell sx={{ color: "#fff" }}>Industry</TableCell>
<TableCell sx={{ color: "#fff" }}>Cloud</TableCell>
<TableCell sx={{ color: "#fff" }}>Discount %</TableCell>
<TableCell sx={{ color: "#fff" }}>MS %</TableCell>
<TableCell sx={{ color: "#fff" }}>Mgmt Email</TableCell>
<TableCell sx={{ color: "#fff" }}>A/C Email</TableCell>
<TableCell sx={{ color: "#fff" }}>Onboard</TableCell>
<TableCell sx={{ color: "#fff" }}>Actions</TableCell> </TableRow> </TableHead>

<TableBody>

{filteredClients.map((c) => (

<TableRow
key={c.id}
hover
sx={{ cursor: "pointer", "&:hover": { background: "#f1f3ff" } }}
onClick={() => handleRowClick(c.id)}

>

<TableCell>{c.name}</TableCell> <TableCell>{c.gst_number}</TableCell> <TableCell>{c.industry}</TableCell> <TableCell>{c.cloud_type}</TableCell> <TableCell>{c.discount_percentage}%</TableCell> <TableCell>{c.managed_service_percentage}%</TableCell> <TableCell>{c.management_email}</TableCell> <TableCell>{c.accounts_email}</TableCell>

<TableCell>
{c.onboard_date ? new Date(c.onboard_date).toLocaleDateString() : "-"}
</TableCell>

<TableCell>
<IconButton onClick={(e)=>handleMenuOpen(e,c)}>
<MoreVertIcon/>
</IconButton>
</TableCell>

</TableRow>

))}

</TableBody>

</Table>

<Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>

<MenuItem onClick={()=>{handleEdit(selectedClient);handleMenuClose();}}>
Edit
</MenuItem>

<MenuItem
sx={{color:"red"}}
onClick={()=>{openDeleteDialog(selectedClient);handleMenuClose();}}
>
Delete
</MenuItem>

</Menu>

</Paper>

{/* DELETE DIALOG */}

<Dialog open={deleteDialogOpen} onClose={closeDeleteDialog}>
<DialogTitle>Delete Client</DialogTitle>
<DialogContent>
<DialogContentText>
Are you sure you want to delete this client?
</DialogContentText>
</DialogContent>
<DialogActions>
<Button onClick={closeDeleteDialog}>Cancel</Button>
<Button color="error" variant="contained" onClick={confirmDelete}>
Delete
</Button>
</DialogActions>
</Dialog>

{/* SNACKBAR */}

<Snackbar
open={snackbar.open}
autoHideDuration={5000}
onClose={handleCloseSnackbar}
anchorOrigin={{vertical:"top",horizontal:"right"}}

>

<Alert
onClose={handleCloseSnackbar}
severity={snackbar.severity}
variant="filled"

>

{snackbar.message} </Alert>

</Snackbar>

</Box>
</Box>
);
}
