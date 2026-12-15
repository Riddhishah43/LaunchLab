import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AnalysisView from "@/components/AnalysisView";
import { apiFetch, formatNetworkError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { FeedbackItem, PublicIdeaDetail } from "@/lib/types";

const FEEDBACK_CATEGORIES = ["General", "Strength", "Risk", "Suggestion"];

export default function PublicIdeaDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [detail, setDetail] = useState<PublicIdeaDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState("Suggestion");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiFetch<PublicIdeaDetail>(`/community/ideas/${id}`)
      .then((data) => setDetail(data))
      .catch((err) => setError(formatNetworkError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpvote = async () => {
    if (!detail) return;
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      const res = await apiFetch<{
        idea_id: number;
        upvotes_count: number;
        viewer_has_upvoted: boolean;
      }>(`/community/ideas/${detail.id}/upvote`, { method: "POST" });
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              upvotes_count: res.upvotes_count,
              viewer_has_upvoted: res.viewer_has_upvoted,
            }
          : prev
      );
    } catch (err) {
      setError(formatNetworkError(err));
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || comment.trim().length < 3) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await apiFetch<FeedbackItem>(`/community/ideas/${detail.id}/feedback`, {
        method: "POST",
        body: JSON.stringify({ category, comment: comment.trim() }),
      });
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              feedback_count: prev.feedback_count + 1,
              feedback: [created, ...prev.feedback],
            }
          : prev
      );
      setComment("");
    } catch (err) {
      setError(formatNetworkError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>{detail ? `${detail.title} — LaunchLab Community` : "Community Pitch — LaunchLab"}</title>
      </Head>

      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-6">
          <Link
            href="/community"
            className="text-sm text-slate-300 hover:text-white transition-colors"
          >
            ← Back to Community Showcase
          </Link>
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
          <div className="h-64 rounded-3xl bg-white/5 animate-pulse" />
        ) : detail ? (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold text-white">{detail.title}</h1>
                <p className="text-sm text-slate-400 mt-1">
                  Pitched by <span className="text-slate-200 font-medium">{detail.author_name}</span>{" "}
                  ({detail.author_stage})
                </p>
              </div>
              <button
                type="button"
                onClick={handleUpvote}
                className={`self-start px-4 py-2 rounded-xl border text-sm font-semibold transition-colors ${
                  detail.viewer_has_upvoted
                    ? "bg-violet-600/30 border-violet-400/50 text-violet-200"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-200"
                }`}
              >
                ▲ Upvote ({detail.upvotes_count})
              </button>
            </div>

            <AnalysisView result={detail.latest_analysis} />

            {/* Peer & Mentor Feedback */}
            <section className="bg-white/[0.06] border border-white/10 rounded-3xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Peer &amp; Mentor Feedback ({detail.feedback.length})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Share constructive insights to help this innovator sharpen their startup.
                </p>
              </div>

              {user ? (
                <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {FEEDBACK_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                          category === cat
                            ? "bg-violet-600 border-violet-500 text-white"
                            : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    required
                    minLength={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write specific, helpful feedback..."
                    className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <button
                    type="submit"
                    disabled={submitting || comment.trim().length < 3}
                    className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-sm font-semibold text-white transition-colors"
                  >
                    {submitting ? "Posting..." : "Post Feedback"}
                  </button>
                </form>
              ) : (
                <div className="bg-slate-950/40 border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                  <span>Sign in to upvote or leave constructive peer feedback.</span>
                  <Link href="/login" className="text-violet-300 hover:text-violet-200 font-semibold">
                    Sign In →
                  </Link>
                </div>
              )}

              <div className="space-y-3">
                {detail.feedback.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No peer feedback yet. Be the first to share thoughts!
                  </p>
                ) : (
                  detail.feedback.map((fb) => (
                    <div
                      key={fb.id}
                      className="bg-slate-950/40 border border-white/10 rounded-2xl p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">
                            {fb.author_name}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300">
                            {fb.category}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400">
                          {new Date(fb.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">{fb.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        ) : null}
      </main>
    </>
  );
}
