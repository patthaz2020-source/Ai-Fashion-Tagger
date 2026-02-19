// src/pages/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@fashion.ai");
  const [password, setPassword] = useState("Admin@12345");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);

      // Read from localStorage immediately (safe after login())
      const u = JSON.parse(localStorage.getItem("user") || "null");
      const role = u?.role;

      navigate(role === "designer" ? "/designer" : "/customer", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
          {/* Left: Brand / value */}
          <div className="hidden lg:block">
            <div className="rounded-3xl border bg-white p-10 shadow-sm">
              <div className="inline-flex items-center gap-2 rounded-full border bg-gray-50 px-3 py-1 text-xs text-gray-700">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                API Online • Local Dev
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight">
                AI Fashion Tagger
              </h1>
              <p className="mt-3 text-gray-600">
                Designers publish looks. Customers explore styles. Predict tags from
                images instantly with your trained model.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4">
                <div className="rounded-2xl border p-5">
                  <div className="text-sm font-semibold">For Designers</div>
                  <div className="mt-1 text-sm text-gray-600">
                    Upload designs, generate tags, and curate collections.
                  </div>
                </div>
                <div className="rounded-2xl border p-5">
                  <div className="text-sm font-semibold">For Customers</div>
                  <div className="mt-1 text-sm text-gray-600">
                    Browse trending styles and discover items by tags.
                  </div>
                </div>
              </div>

              <div className="mt-10 text-xs text-gray-500">
                Tip: use <span className="font-medium">admin@fashion.ai</span> /{" "}
                <span className="font-medium">Admin@12345</span> for MVP login.
              </div>
            </div>
          </div>

          {/* Right: Login card */}
          <div className="flex items-center justify-center">
            <div className="w-full max-w-md">
              <div className="rounded-3xl border bg-white p-8 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Welcome back</h2>
                    <p className="mt-1 text-sm text-gray-600">
                      Login to continue to your dashboard.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-black px-3 py-2 text-xs font-semibold text-white">
                    v1.0
                  </div>
                </div>

                {error ? (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <input
                      className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Password</label>
                    <input
                      className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                  </div>

                  <button
                    disabled={loading}
                    className="w-full rounded-xl bg-black py-2.5 text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {loading ? "Signing in..." : "Login"}
                  </button>
                </form>

                <div className="mt-5 flex items-center justify-between text-sm">
                  <Link to="/" className="text-gray-600 hover:text-black">
                    ← Back to Home
                  </Link>
                  <Link to="/register" className="font-medium text-black hover:underline">
                    Create account
                  </Link>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-gray-500">
                By continuing, you agree to the platform terms (MVP).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
