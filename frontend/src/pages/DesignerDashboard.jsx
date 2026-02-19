import { useEffect, useState } from "react";
import { createDesign, getDesigns } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import UploadBox from "../components/UploadBox";
import MasonryGrid from "../components/MasonryGrid";
import DesignCard from "../components/DesignCard";
import EmptyState from "../components/EmptyState";

export default function DesignerDashboard() {
  const { token } = useAuth();
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [err, setErr] = useState("");
  const [designs, setDesigns] = useState([]);

  const load = async () => {
    setLoadingFeed(true);
    setErr("");
    try {
      const data = await getDesigns({ limit: 60 });
      setDesigns(data);
    } catch (e) {
      setErr(e.message || "Failed to load");
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onUpload = async (file, title) => {
    setLoadingUpload(true);
    setErr("");
    try {
      await createDesign(file, token, { title });
      await load(); // refresh home feed
    } catch (e) {
      setErr(e.message || "Upload failed");
    } finally {
      setLoadingUpload(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="rounded-3xl border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Designer Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Upload designs. They are auto-tagged and appear on the Home feed instantly.
        </p>
      </div>

      {err ? (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {err}
        </div>
      ) : null}

      <div className="mt-6">
        <UploadBox
          title="Upload a new design"
          subtitle="Your model auto-generates tags. The post appears on the home feed."
          buttonText="Publish design"
          onSubmit={onUpload}
          loading={loadingUpload}
        />
      </div>

      <div className="mt-6 rounded-3xl border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Latest Home Feed</h2>
          <button
            onClick={load}
            className="rounded-xl border bg-white px-4 py-2 text-sm font-semibold hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4">
          {loadingFeed ? (
            <div className="text-sm text-gray-600">Loading...</div>
          ) : designs.length === 0 ? (
            <EmptyState title="No designs yet" desc="Upload your first design to populate the feed." />
          ) : (
            <MasonryGrid>
              {designs.map((d) => (
                <DesignCard key={d.id} design={d} />
              ))}
            </MasonryGrid>
          )}
        </div>
      </div>
    </div>
  );
}
