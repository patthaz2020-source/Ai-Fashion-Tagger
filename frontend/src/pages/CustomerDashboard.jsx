import { useState } from "react";
import { matchDesigns } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import UploadBox from "../components/UploadBox";
import MasonryGrid from "../components/MasonryGrid";
import EmptyState from "../components/EmptyState";

function MatchCard({ m }) {
  return (
    <div className="mb-4 break-inside-avoid">
      <div className="rounded-2xl border bg-white shadow-sm overflow-hidden">
        <img
          src={`http://127.0.0.1:8000${m.image_url}`}
          alt={m.title || "Match"}
          className="w-full h-auto object-cover"
          loading="lazy"
        />
        <div className="p-4">
          <div className="font-semibold">{m.title || "Design Match"}</div>
          <div className="text-xs text-gray-500 mt-1">
            Designer ID: {m.designer_id} • Match: {m.match_score.toFixed(2)}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(m.top_labels || []).slice(0, 8).map((t) => (
              <span key={t} className="text-xs rounded-full border bg-white px-3 py-1">
                #{t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  const { token } = useAuth();

  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [customerTags, setCustomerTags] = useState([]);
  const [matches, setMatches] = useState([]);

  const onMatch = async (file) => {
    setLoading(true);
    setErr("");
    setCustomerTags([]);
    setMatches([]);

    try {
      const res = await matchDesigns(file, token, { threshold: 0.35, topK: 6 });
      setCustomerTags(res.customer_top_tags || []);
      setMatches(res.matches || []);
    } catch (e) {
      setErr(e.message || "Matching failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="rounded-3xl border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Customer Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Upload a reference image. We tag it, then match it with designer posts.
        </p>
      </div>

      {err ? (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {err}
        </div>
      ) : null}

      <div className="mt-6">
        <UploadBox
          title="Upload reference image"
          subtitle="We extract top tags and match with designer designs quickly."
          buttonText="Find matching designs"
          onSubmit={(file) => onMatch(file)}
          loading={loading}
        />
      </div>

      <div className="mt-6 rounded-3xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Predicted Tags</h2>
        <p className="mt-1 text-sm text-gray-600">Most common tags from your image.</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {customerTags?.length ? (
            customerTags.map((t) => (
              <span key={t.label} className="text-sm rounded-full border bg-white px-3 py-1 shadow-sm">
                <span className="font-medium">#{t.label}</span>{" "}
                <span className="text-gray-500">{Math.round(t.score * 100)}%</span>
              </span>
            ))
          ) : (
            <span className="text-sm text-gray-500">Upload an image to see tags.</span>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-3xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Matched Designs</h2>
        <p className="mt-1 text-sm text-gray-600">Pinterest-style matches from designers.</p>

        <div className="mt-4">
          {!loading && matches?.length === 0 ? (
            <EmptyState
              title="No matches yet"
              desc="Upload a reference image to find similar designer posts."
            />
          ) : (
            <MasonryGrid>
              {matches.map((m) => (
                <MatchCard key={m.id} m={m} />
              ))}
            </MasonryGrid>
          )}
        </div>
      </div>
    </div>
  );
}
