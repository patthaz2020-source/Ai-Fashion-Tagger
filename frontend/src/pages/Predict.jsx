import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ImageUploader from "../components/ImageUploader";
import TagResults from "../components/TagResults";
import ProbabilityTable from "../components/ProbabilityTable";
import Toggle from "../components/Toggle";
import RawProbtable from "../components/RawProbtable";
import { predictImage } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function Predict() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [advancedMode, setAdvancedMode] = useState(false);
  const [threshold, setThreshold] = useState(0.35);
  const [topK, setTopK] = useState(5);

  const [topTags, setTopTags] = useState([]);
  const [rawProb, setRawProb] = useState({ labels: [], scores: [] });

  const hasResults = useMemo(
    () => (topTags?.length > 0) || (rawProb?.labels?.length > 0),
    [topTags, rawProb]
  );

  const onPredict = async (file) => {
    setError("");
    setLoading(true);

    try {
      const res = await predictImage(file, token, { threshold, topK });

      // ✅ Match backend exactly
      setTopTags(res?.top_tags || []);
      setRawProb(res?.raw_probabilities || { labels: [], scores: [] });

    } catch (e) {
      const msg = e?.message || "Prediction failed";

      if (msg.toLowerCase().includes("session expired")) {
        logout();
        navigate("/login");
        return;
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl p-4">
      {/* Controls */}
      <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Fashion Tag Prediction</h2>
        <p className="mt-1 text-sm text-gray-600">
          Upload a fashion image and the model will return predicted tags with confidence.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-gray-50 p-4">
            <p className="text-sm font-medium">Threshold</p>
            <input
              type="range"
              min="0.05"
              max="0.95"
              step="0.05"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="mt-2 w-full"
            />
            <p className="mt-1 text-sm text-gray-700">{threshold.toFixed(2)}</p>
          </div>

          <div className="rounded-xl border bg-gray-50 p-4">
            <p className="text-sm font-medium">Top K</p>
            <select
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="mt-2 w-full rounded-lg border bg-white p-2"
            >
              {[3, 5, 10, 15, 20].map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-600">Number of tags returned</p>
          </div>

          <Toggle
            label="Advanced Mode"
            description="Show full probability distribution for all labels"
            enabled={advancedMode}
            onChange={setAdvancedMode}
          />
        </div>

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      </div>

      {/* Upload */}
      <ImageUploader onPredict={onPredict} loading={loading} />

      {/* Results */}
      {hasResults ? (
        <div className="mt-6 rounded-2xl border bg-white p-6 shadow-sm">
          {/* Your TagResults already renders chips + bars */}
          <TagResults topTags={topTags} />

          {/* Table for top tags (we adapt to its expected shape) */}
          {topTags?.length ? (
            <ProbabilityTable
              data={{
                labels: topTags.map((t) => t.label),
                scores: topTags.map((t) => t.score),
              }}
            />
          ) : null}

          {/* Advanced raw table */}
          {advancedMode ? <RawProbtable raw={rawProb} /> : null}
        </div>
      ) : null}
    </div>
  );
}
