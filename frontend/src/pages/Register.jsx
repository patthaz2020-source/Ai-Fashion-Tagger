import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
        await register({
            email,
            password,
            role,
            full_name: fullName,
            phone,
            bio: bio || null,
          });
          

      navigate(role === "designer" ? "/designer" : "/customer", { replace: true });
    } catch (err) {
      setError(err.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-gray-600">Choose a role and start using the platform.</p>

        {error ? (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Full name</label>
            <input
              className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Phone</label>
            <input
              className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+94 7X XXX XXXX"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Bio (optional)</label>
            <textarea
              className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short intro about you..."
              rows={3}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>
            <input
              className="mt-2 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>

          <div className="rounded-2xl border bg-gray-50 p-4">
            <div className="text-sm font-medium">Register as</div>
            <div className="mt-3 flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" checked={role === "customer"} onChange={() => setRole("customer")} />
                Customer
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" checked={role === "designer"} onChange={() => setRole("designer")} />
                Designer
              </label>
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full rounded-xl bg-black py-2.5 text-white text-sm font-semibold disabled:opacity-60"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between text-sm">
          <Link to="/" className="text-gray-600 hover:text-black">← Home</Link>
          <Link to="/login" className="font-medium hover:underline">Already have an account?</Link>
        </div>
      </form>
    </div>
  );
}
