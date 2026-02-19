import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RoleRoute({ role, children }) {
  const { token, user } = useAuth();
  if (!token) return <Navigate to="/login" replace />;

  const u = user || JSON.parse(localStorage.getItem("user") || "null");
  if (!u?.role) return <Navigate to="/login" replace />;

  if (u.role !== role) {
    return <Navigate to={u.role === "designer" ? "/designer" : "/customer"} replace />;
  }

  return children;
}
