import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { getVerdictStyle } from "@/components/AnalysisView";
import { apiFetch, formatNetworkError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { IdeaSummary } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [ideas, setIdeas] = useState<IdeaSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    apiFetch<IdeaSummary[]>("/ideas")
      .then((data) => setIdeas(data))
      .catch((err) => setError(formatNetworkError(err)))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  const handleDelete = async (id: number) => {
    try {
      await apiFetch<void>(`/ideas/${id}`, { method: "DELETE" });
      setIdeas((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(formatNetworkError(err));
    }
  };

  const scores = ideas
    .map((i) => i.latest_score)
    .filter((s): s is number => typeof s === "number");
  const avgScore = scores.length
    ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
    : 0;
  const bestScore = scores.length ? Math.max(...scores) : 0;

  return (
    <>
      <Head>
        <title>My Workspace — LaunchLab</title>
      </Head>

      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Innovator Workspace</h1>
            <p className="text-sm text-slate-400 mt-1">
              {user ? `Welcome back, ${user.name} (${user.stage})` : "Loading your workspace..."}
            </p>
          </div>
          <Link
            href="/analyze"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-sm font-semibold text-white transition-all shadow-lg shadow-violet-950/40"
          >
            + New Idea Analysis
          </Link>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Saved Ideas" value={String(ideas.length)} />
          <StatCard label="Average Score" value={scores.length ? `${avgScore}/100` : "—"} />
          <StatCard label="Top Score" value={scores.length ? `${bestScore}/100` : "—"} />
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 bg-rose-500/10 border border-rose-500/30 rounded-2xl px-5 py-3 text-rose-300 text-sm"
          >
            {error}
          </div>
        )}

        {loading || authLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : ideas.length === 0 ? (
          <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-10 text-center">
            <h2 className="text-xl font-bold text-white">No saved startup ideas yet</h2>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
              Run your first idea validation and save it to your workspace to track score improvements across iterations.
            </p>
            <Link
              href="/analyze"
              className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition-colors"
            >
              Validate Your First Idea
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {ideas.map((item) => {
              const verdictStyle = getVerdictStyle(item.latest_verdict || "");
              return (
                <div
                  key={item.id}
                  className="bg-white/[0.06] hover:bg-white/[0.08] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                >
                  <Link href={`/ideas/${item.id}`} className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-white truncate">{item.title}</h2>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                        v{item.version_count}
                      </span>
                      {item.is_public && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                          Public
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-300 mt-1 line-clamp-2">{item.idea_text}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {item.industry} • {item.target_audience} • {item.country}
                    </p>
                  </Link>

                  <div className="shrink-0 flex items-center gap-3">
                    {item.latest_score !== null && (
                      <div className="text-right">
                        <div className="text-xl font-extrabold text-white">
                          {item.latest_score}/100
                        </div>
                        {item.latest_verdict && (
                          <span
                            className={`inline-block text-[11px] px-2 py-0.5 rounded-full border ${verdictStyle.badge}`}
                          >
                            {item.latest_verdict}
                          </span>
                        )}
                      </div>
                    )}
                    <Link
                      href={`/ideas/${item.id}`}
                      className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white transition-colors"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-medium text-rose-300 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/[0.06] border border-white/10 rounded-2xl p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="text-2xl font-extrabold text-white mt-1">{value}</div>
    </div>
  );
}
