import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import TechnicianDashboard from "./pages/technician/TechnicianDashboard";
import RequireAuth from "./components/RequireAuth";
import { getAuth, homePathFor } from "./auth";

// Root: send logged-in users to their dashboard, everyone else to login.
function HomeRedirect() {
  const auth = getAuth();
  return <Navigate to={auth?.token ? homePathFor(auth.role) : "/login"} replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/customer"
        element={
          <RequireAuth role="CUSTOMER">
            <CustomerDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/technician"
        element={
          <RequireAuth role="TECHNICIAN">
            <TechnicianDashboard />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
