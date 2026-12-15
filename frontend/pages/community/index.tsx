import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { getVerdictStyle } from "@/components/AnalysisView";
import { apiFetch, formatNetworkError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { INDUSTRIES, type PublicIdeaSummary } from "@/lib/types";

export default function CommunityPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [ideas, setIdeas] = useState<PublicIdeaSummary[]>([]);
  const [industry, setIndustry] = useState("");
  const [sort, setSort] = useState<"recent" | "top">("recent");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIdeas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ sort });
      if (industry) params.set("industry", industry);
      const data = await apiFetch<PublicIdeaSummary[]>(`/community/ideas?${params.toString()}`);
      setIdeas(data);
    } catch (err) {
      setError(formatNetworkError(err));
    } finally {
      setLoading(false);
    }
  }, [industry, sort]);

  useEffect(() => {
    loadIdeas();
  }, [loadIdeas]);

  const handleUpvote = async (ideaId: number) => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      const res = await apiFetch<{
        idea_id: number;
        upvotes_count: number;
        viewer_has_upvoted: boolean;
      }>(`/community/ideas/${ideaId}/upvote`, { method: "POST" });
      setIdeas((prev) =>
        prev.map((item) =>
          item.id === ideaId
            ? {
                ...item,
                upvotes_count: res.upvotes_count,
                viewer_has_upvoted: res.viewer_has_upvoted,
              }
            : item
        )
      );
    } catch (err) {
      setError(formatNetworkError(err));
    }
  };

  return (
    <>
      <Head>
        <title>Community Showcase — LaunchLab</title>
      </Head>

      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Innovator Community Showcase</h1>
            <p className="text-sm text-slate-400 mt-1">
              Explore startup pitches from young founders, upvote promising concepts, and share constructive feedback.
            </p>
          </div>
          <Link
            href="/analyze"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-sm font-semibold text-white transition-all"
          >
            Pitch Your Idea
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSort("recent")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                sort === "recent"
                  ? "bg-violet-600 border-violet-500 text-white"
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              Newest
            </button>
            <button
              type="button"
              onClick={() => setSort("top")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                sort === "top"
                  ? "bg-violet-600 border-violet-500 text-white"
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              Top Upvoted
            </button>
          </div>

          <select
            aria-label="Filter by industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="bg-slate-950/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="" className="bg-slate-900">
              All Industries
            </option>
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind} className="bg-slate-900">
                {ind}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 bg-rose-500/10 border border-rose-500/30 rounded-2xl px-5 py-3 text-rose-300 text-sm"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : ideas.length === 0 ? (
          <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-10 text-center">
            <h2 className="text-xl font-bold text-white">No public ideas yet</h2>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
              Save an idea in your Workspace and click &ldquo;Publish to Community&rdquo; to be the first founder showcased here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ideas.map((item) => {
              const verdictStyle = getVerdictStyle(item.latest_verdict);
              return (
                <div
                  key={item.id}
                  className="bg-white/[0.06] hover:bg-white/[0.08] border border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/community/${item.id}`} className="min-w-0">
                        <h2 className="text-lg font-bold text-white hover:text-violet-200 transition-colors truncate">
                          {item.title}
                        </h2>
                      </Link>
                      <span
                        className={`shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${verdictStyle.badge}`}
                      >
                        {item.latest_score}/100
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      by <span className="text-slate-200 font-medium">{item.author_name}</span> (
                      {item.author_stage}) • {item.industry}
                    </p>
                    <p className="text-sm text-slate-300 mt-3 line-clamp-3">{item.idea_text}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpvote(item.id)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                          item.viewer_has_upvoted
                            ? "bg-violet-600/30 border-violet-400/50 text-violet-200"
                            : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300"
                        }`}
                      >
                        ▲ {item.upvotes_count}
                      </button>
                      <Link
                        href={`/community/${item.id}`}
                        className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1"
                      >
                        {item.feedback_count}{" "}
                        {item.feedback_count === 1 ? "comment" : "comments"}
                      </Link>
                    </div>
                    <Link
                      href={`/community/${item.id}`}
                      className="text-xs font-semibold text-violet-300 hover:text-violet-200"
                    >
                      View &amp; Give Feedback →
                    </Link>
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
