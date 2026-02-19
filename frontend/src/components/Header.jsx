import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Header() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const dashPath = user?.role === "designer" ? "/designer" : "/customer";

  const navClass = (path) =>
    [
      "px-3 py-2 rounded-xl text-sm font-semibold",
      pathname === path ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100",
    ].join(" ");

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 border-b bg-white">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-bold text-lg">
          AI Fashion Tagger
        </Link>

        <nav className="flex items-center gap-2">
          <Link className={navClass("/")} to="/">Home</Link>

          {token ? (
            <>
              <Link className={navClass(dashPath)} to={dashPath}>
                Dashboard
              </Link>
              <Link className={navClass("/predict")} to="/predict">
                Predict
              </Link>

              <div className="hidden sm:flex items-center gap-2 ml-2 rounded-2xl border bg-gray-50 px-3 py-1.5">
                <span className="text-xs text-gray-600 truncate max-w-[180px]">{user?.email}</span>
                <span className="text-xs font-semibold rounded-full bg-black text-white px-2 py-0.5">
                  {user?.role}
                </span>
              </div>

              <button
                onClick={onLogout}
                className="ml-2 rounded-xl border px-3 py-2 text-sm font-semibold hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className={navClass("/login")} to="/login">Login</Link>
              <Link className="px-3 py-2 rounded-xl text-sm font-semibold bg-black text-white" to="/register">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
