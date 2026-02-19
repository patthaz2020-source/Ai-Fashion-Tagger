import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

import Header from "./components/Header";
import ProtectedRoute from "./auth/ProtectedRoute";
import RoleRoute from "./auth/RoleRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Predict from "./pages/Predict";
import DesignerDashboard from "./pages/DesignerDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";

function ProtectedLayout({ children }) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">{children}</main>
    </>
  );
}

function RedirectToRoleDashboard() {
  const u = JSON.parse(localStorage.getItem("user") || "null");
  const role = u?.role;
  return <Navigate to={role === "designer" ? "/designer" : "/customer"} replace />;
}

export default function App() {
  const { token, user } = useAuth();

  // Decide best dashboard for logged-in users
  const dashPath = user?.role === "designer" ? "/designer" : "/customer";

  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={token ? <Navigate to={dashPath} replace /> : <Login />}
      />

      <Route
        path="/register"
        element={token ? <Navigate to={dashPath} replace /> : <Register />}
      />

      {/* Protected: Predict (any logged-in user) */}
      <Route
        path="/predict"
        element={
          <ProtectedRoute>
            <ProtectedLayout>
              <Predict />
            </ProtectedLayout>
          </ProtectedRoute>
        }
      />

      {/* Protected: Role dashboards */}
      <Route
        path="/designer"
        element={
          <RoleRoute role="designer">
            <ProtectedLayout>
              <DesignerDashboard />
            </ProtectedLayout>
          </RoleRoute>
        }
      />

      <Route
        path="/customer"
        element={
          <RoleRoute role="customer">
            <ProtectedLayout>
              <CustomerDashboard />
            </ProtectedLayout>
          </RoleRoute>
        }
      />

      {/* Optional: if old /dashboard exists, redirect it */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RedirectToRoleDashboard />
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
