import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import ClientDetail from "./pages/ClientDetails";
import Agreements from "./pages/Agreements";
import Investigations from "./pages/Investigations";
import Invoice from "./pages/Invoices";
import AWSAccounts from "./pages/AWSAccounts";
import AWSCostPage from "./pages/AWSCostPage";

// Private route wrapper
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("access_token");
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <Routes>

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Private routes */}

        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/clients"
          element={
            <PrivateRoute>
              <Clients />
            </PrivateRoute>
          }
        />

        <Route
          path="/clients/:id"
          element={
            <PrivateRoute>
              <ClientDetail />
            </PrivateRoute>
          }
        />

        <Route
          path="/invoices"
          element={
            <PrivateRoute>
              <Invoice />
            </PrivateRoute>
          }
        />

        <Route
          path="/agreements"
          element={
            <PrivateRoute>
              <Agreements />
            </PrivateRoute>
          }
        />

        <Route
          path="/investigations"
          element={
            <PrivateRoute>
              <Investigations />
            </PrivateRoute>
          }
        />

        {/* AWS pages */}

        <Route
          path="/aws-accounts/:id"
          element={
            <PrivateRoute>
              <AWSAccounts />
            </PrivateRoute>
          }
        />

        <Route
          path="/aws-cost/:accountId"
          element={
            <PrivateRoute>
              <AWSCostPage />
            </PrivateRoute>
          }
        />

      </Routes>
    </Router>
  );
}

export default App;