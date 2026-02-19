import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold">Fashion AI Dashboard</h2>
        <p className="mt-1 text-sm text-gray-600">
          Welcome! Use the Predict page to upload an image and generate tags.
        </p>

        <div className="mt-4 rounded-xl bg-gray-50 p-4 border">
          <p className="text-sm">
            <span className="font-medium">Logged in as:</span>{" "}
            {user?.email || "Unknown"}
          </p>
          <p className="text-sm">
            <span className="font-medium">Role:</span>{" "}
            {user?.role || "Unknown"}
          </p>
        </div>

        <div className="mt-6 flex gap-3">
          <Link
            to="/predict"
            className="rounded-xl bg-black px-4 py-2 text-white text-sm"
          >
            Go to Predict
          </Link>

          <a
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border px-4 py-2 text-sm hover:bg-gray-50"
          >
            Open API Docs
          </a>
        </div>
      </div>
    </div>
  );
}
