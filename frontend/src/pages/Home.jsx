import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getDesigns } from "../api/client";
import MasonryGrid from "../components/MasonryGrid";
import DesignCard from "../components/DesignCard";
import TagChips from "../components/TagChips";
import EmptyState from "../components/EmptyState";
import { useAuth } from "../auth/AuthContext";

export default function Home() {
  const { token, user } = useAuth();

  const [designs, setDesigns] = useState([]);
  const [activeTag, setActiveTag] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const dashPath = user?.role === "designer" ? "/designer" : "/customer";

  const load = async (tag = "") => {
    setLoading(true);
    setErr("");
    try {
      const data = await getDesigns({ tag, limit: 60, offset: 0 });
      setDesigns(data);
    } catch (e) {
      setErr(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(activeTag);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTag]);

  const allTags = useMemo(() => {
    const s = new Set();
    designs.forEach((d) => (d.top_labels || []).forEach((t) => s.add(t)));
    return Array.from(s).slice(0, 30);
  }, [designs]);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return designs;
    return designs.filter((d) => {
      const title = (d.title || "").toLowerCase();
      const tags = (d.top_labels || []).join(" ").toLowerCase();
      return title.includes(qq) || tags.includes(qq);
    });
  }, [designs, q]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Fashion Design Feed</h1>
            <p className="text-sm text-gray-600 mt-1">
              Browse designer posts and filter by tags (Pinterest style).
            </p>
          </div>

          <div className="flex gap-2">
            {token ? (
              <Link className="rounded-xl bg-black px-4 py-2 text-white text-sm font-semibold" to={dashPath}>
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link className="rounded-xl border bg-white px-4 py-2 text-sm font-semibold" to="/login">
                  Login
                </Link>
                <Link className="rounded-xl bg-black px-4 py-2 text-white text-sm font-semibold" to="/register">
                  Register
                </Link>
              </>
            )}
          </div>
        </header>

        <div className="mt-6 rounded-3xl border bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex-1">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search designs by title or tag..."
                className="w-full rounded-2xl border px-4 py-3 outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <div className="md:ml-4">
              <button
                onClick={() => load(activeTag)}
                className="w-full md:w-auto rounded-2xl border bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-50"
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="mt-4">
            <TagChips
              tags={allTags}
              activeTag={activeTag}
              onSelect={(t) => setActiveTag(t)}
              onClear={() => setActiveTag("")}
            />
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="rounded-3xl border bg-white p-10 text-center text-sm text-gray-600 shadow-sm">
              Loading designs...
            </div>
          ) : err ? (
            <EmptyState
              title="Could not load designs"
              desc={err}
              action={
                <button
                  onClick={() => load("")}
                  className="rounded-xl bg-black px-4 py-2 text-white text-sm font-semibold"
                >
                  Try again
                </button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No designs found"
              desc="Try another tag or search term."
              action={
                <button
                  onClick={() => {
                    setActiveTag("");
                    setQ("");
                  }}
                  className="rounded-xl border bg-white px-4 py-2 text-sm font-semibold hover:bg-gray-50"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <MasonryGrid>
              {filtered.map((d) => (
                <DesignCard key={d.id} design={d} onTagClick={(t) => setActiveTag(t)} />
              ))}
            </MasonryGrid>
          )}
        </div>
      </div>
    </div>
  );
}
