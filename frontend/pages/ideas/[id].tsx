import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AnalysisView, { getVerdictStyle } from "@/components/AnalysisView";
import MilestoneTracker from "@/components/MilestoneTracker";
import { apiFetch, formatNetworkError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { INDUSTRIES, type IdeaDetail, type MentorMessage } from "@/lib/types";

const MENTOR_STARTERS = [
  "How do I get my first 10 users?",
  "What pricing model should I test first?",
  "How can I validate this with $0 budget?",
  "What is my biggest risk right now?",
];

export default function IdeaWorkspacePage() {
  const router = useRouter();
  const { id } = router.query;
  const { user, loading: authLoading } = useAuth();

  const [ideaDetail, setIdeaDetail] = useState<IdeaDetail | null>(null);
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Iterate form state
  const [title, setTitle] = useState("");
  const [ideaText, setIdeaText] = useState("");
  const [industry, setIndustry] = useState("");
  const [audience, setAudience] = useState("");
  const [country, setCountry] = useState("");
  const [reanalyzing, setReanalyzing] = useState(false);

  // Mentor chat state
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const [togglingVisibility, setTogglingVisibility] = useState(false);

  useEffect(() => {
    if (authLoading || !id) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    setLoading(true);
    Promise.all([
      apiFetch<IdeaDetail>(`/ideas/${id}`),
      apiFetch<MentorMessage[]>(`/ideas/${id}/chat`),
    ])
      .then(([data, chatHistory]) => {
        setIdeaDetail(data);
        setTitle(data.title);
        setIdeaText(data.idea_text);
        setIndustry(data.industry === "Not specified" ? "" : data.industry);
        setAudience(data.target_audience === "Not specified" ? "" : data.target_audience);
        setCountry(data.country === "Not specified" ? "" : data.country);
        setSelectedVersionId(data.versions[0]?.id ?? null);
        setMessages(chatHistory);
      })
      .catch((err) => setError(formatNetworkError(err)))
      .finally(() => setLoading(false));
  }, [authLoading, id, user, router]);

  const handleReanalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaDetail || !ideaText.trim()) return;

    setReanalyzing(true);
    setError(null);
    try {
      const updated = await apiFetch<IdeaDetail>(`/ideas/${ideaDetail.id}/reanalyze`, {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          idea: ideaText.trim(),
          industry,
          target_audience: audience.trim(),
          country: country.trim(),
        }),
      });
      setIdeaDetail(updated);
      setSelectedVersionId(updated.versions[0]?.id ?? null);
    } catch (err) {
      setError(formatNetworkError(err));
    } finally {
      setReanalyzing(false);
    }
  };

  const handleSendChat = async (text: string) => {
    const trimmed = text.trim();
    if (!ideaDetail || !trimmed || sendingChat) return;

    setSendingChat(true);
    setChatInput("");
    setError(null);
    try {
      const updatedChat = await apiFetch<MentorMessage[]>(`/ideas/${ideaDetail.id}/chat`, {
        method: "POST",
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages(updatedChat);
    } catch (err) {
      setError(formatNetworkError(err));
      setChatInput(trimmed);
    } finally {
      setSendingChat(false);
    }
  };

  const handleTogglePublic = async () => {
    if (!ideaDetail || togglingVisibility) return;
    setTogglingVisibility(true);
    try {
      const updated = await apiFetch<{ is_public: boolean }>(
        `/ideas/${ideaDetail.id}/visibility`,
        {
          method: "PATCH",
          body: JSON.stringify({ is_public: !ideaDetail.is_public }),
        }
      );
      setIdeaDetail((prev) => (prev ? { ...prev, is_public: updated.is_public } : prev));
    } catch (err) {
      setError(formatNetworkError(err));
    } finally {
      setTogglingVisibility(false);
    }
  };

  const activeVersion =
    ideaDetail?.versions.find((v) => v.id === selectedVersionId) ?? ideaDetail?.versions[0] ?? null;

  return (
    <>
      <Head>
        <title>{ideaDetail ? `${ideaDetail.title} — LaunchLab` : "Idea Workspace — LaunchLab"}</title>
      </Head>

      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/dashboard"
            className="text-sm text-slate-300 hover:text-white transition-colors"
          >
            ← Back to Workspace
          </Link>

          {ideaDetail && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={togglingVisibility}
                onClick={handleTogglePublic}
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  ideaDetail.is_public
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25"
                    : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                }`}
              >
                {ideaDetail.is_public ? "Published in Community ✓" : "Publish to Community"}
              </button>
              {ideaDetail.is_public && (
                <Link
                  href={`/community/${ideaDetail.id}`}
                  className="text-xs text-violet-300 hover:text-violet-200 font-medium"
                >
                  View public pitch →
                </Link>
              )}
            </div>
          )}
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
          <div className="h-64 rounded-3xl bg-white/5 animate-pulse" />
        ) : ideaDetail ? (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-extrabold text-white">{ideaDetail.title}</h1>
              <p className="text-sm text-slate-400 mt-1">
                {ideaDetail.versions.length} analysis{" "}
                {ideaDetail.versions.length === 1 ? "version" : "versions"} recorded
              </p>
            </div>

            {/* Active Version Analysis */}
            {activeVersion && (
              <AnalysisView
                result={activeVersion}
                versionLabel={`Version ${activeVersion.version_number}`}
              />
            )}

            <MilestoneTracker
              versionCount={ideaDetail.versions.length}
              mentorMessageCount={messages.length}
              isPublic={ideaDetail.is_public}
            />

            {/* AI Startup Mentor Chat */}
            <section className="bg-white/[0.06] border border-white/10 rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-white">AI Startup Mentor</h2>
                  <p className="text-xs text-slate-400">
                    Ask follow-up questions about customer discovery, MVP scope, pricing, or risks.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {MENTOR_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    disabled={sendingChat}
                    onClick={() => handleSendChat(starter)}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-violet-500/20 border border-white/10 hover:border-violet-400/40 text-slate-300 hover:text-white transition-colors"
                  >
                    {starter}
                  </button>
                ))}
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {messages.length === 0 ? (
                  <div className="bg-slate-950/40 border border-white/10 rounded-2xl p-4 text-xs text-slate-400">
                    No mentor messages yet. Pick a starter prompt above or ask your own question below.
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                        msg.role === "user"
                          ? "bg-violet-600/25 border border-violet-400/30 text-white ml-8"
                          : "bg-slate-950/60 border border-white/10 text-slate-200 mr-8"
                      }`}
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        {msg.role === "user" ? "You" : "Startup Mentor"}
                      </div>
                      {msg.content}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChat(chatInput);
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask your startup mentor anything about this idea..."
                  className="flex-1 bg-slate-950/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <button
                  type="submit"
                  disabled={sendingChat || !chatInput.trim()}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-sm font-semibold text-white transition-colors"
                >
                  {sendingChat ? "Thinking..." : "Ask Mentor"}
                </button>
              </form>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Iterate & Re-analyze Form */}
              <form
                onSubmit={handleReanalyze}
                className="lg:col-span-2 bg-white/[0.06] border border-white/10 rounded-3xl p-6 space-y-4"
              >
                <div>
                  <h2 className="text-lg font-bold text-white">Iterate &amp; Re-analyze</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Refine your problem framing, audience, or business model to generate a new scored version.
                  </p>
                </div>

                <div>
                  <label htmlFor="iter-title" className="block text-xs font-medium text-slate-300 mb-1">
                    Project Title
                  </label>
                  <input
                    id="iter-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <div>
                  <label htmlFor="iter-idea" className="block text-xs font-medium text-slate-300 mb-1">
                    Refined Idea Pitch
                  </label>
                  <textarea
                    id="iter-idea"
                    rows={4}
                    required
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                    className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="iter-industry" className="block text-xs font-medium text-slate-300 mb-1">
                      Industry
                    </label>
                    <select
                      id="iter-industry"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    >
                      <option value="" className="bg-slate-900">
                        Optional
                      </option>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind} className="bg-slate-900">
                          {ind}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="iter-audience" className="block text-xs font-medium text-slate-300 mb-1">
                      Audience
                    </label>
                    <input
                      id="iter-audience"
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="iter-country" className="block text-xs font-medium text-slate-300 mb-1">
                      Country
                    </label>
                    <input
                      id="iter-country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={reanalyzing || !ideaText.trim()}
                  className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all"
                >
                  {reanalyzing
                    ? "Running new analysis..."
                    : `Run Version ${ideaDetail.versions.length + 1} Analysis`}
                </button>
              </form>

              {/* Version History Timeline */}
              <div className="bg-white/[0.06] border border-white/10 rounded-3xl p-6 space-y-3">
                <h2 className="text-lg font-bold text-white">Version History</h2>
                <div className="space-y-2.5">
                  {ideaDetail.versions.map((ver, idx) => {
                    const prev = ideaDetail.versions[idx + 1];
                    const delta = prev ? ver.score - prev.score : null;
                    const style = getVerdictStyle(ver.verdict);
                    const isSelected = activeVersion?.id === ver.id;
                    return (
                      <button
                        key={ver.id}
                        type="button"
                        onClick={() => setSelectedVersionId(ver.id)}
                        className={`w-full text-left rounded-2xl p-3.5 border transition-colors ${
                          isSelected
                            ? "bg-violet-500/15 border-violet-400/50"
                            : "bg-white/[0.03] hover:bg-white/[0.07] border-white/10"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">
                            Version {ver.version_number}
                          </span>
                          <div className="flex items-center gap-2">
                            {delta !== null && delta !== 0 && (
                              <span
                                className={`text-[11px] font-semibold ${
                                  delta > 0 ? "text-emerald-400" : "text-rose-400"
                                }`}
                              >
                                {delta > 0 ? `+${delta}` : delta} pts
                              </span>
                            )}
                            <span className="text-sm font-extrabold text-white">{ver.score}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className={`text-[11px] px-2 py-0.5 rounded-full border ${style.badge}`}>
                            {ver.verdict}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(ver.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </>
  );
}
