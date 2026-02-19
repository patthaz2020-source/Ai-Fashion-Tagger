import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { login as apiLogin, registerUser as apiRegister } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  const isAuthenticated = !!token;

  const syncAuth = (data) => {
    const accessToken = data?.access_token;
    if (!accessToken) throw new Error("No access token returned from server");

    setToken(accessToken);
    localStorage.setItem("token", accessToken);

    if (data?.user) {
      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
    } else {
      setUser(null);
      localStorage.removeItem("user");
    }
  };

  const login = async (email, password) => {
    const data = await apiLogin(email, password);
    syncAuth(data);
  };

  /**
   * ✅ register(payload)
   * payload = { email, password, role, full_name, phone, bio? }
   */
  const register = async (payload) => {
    const data = await apiRegister(payload);
    syncAuth(data);
  };

  const logout = () => {
    setUser(null);
    setToken("");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  // Optional: keep state in sync if storage changes
  useEffect(() => {
    const onStorage = () => {
      setToken(localStorage.getItem("token") || "");
      const raw = localStorage.getItem("user");
      setUser(raw ? JSON.parse(raw) : null);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({ user, token, isAuthenticated, login, register, logout }),
    [user, token, isAuthenticated]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
