import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AnalysisView from "@/components/AnalysisView";
import { apiFetch, formatNetworkError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { EXAMPLE_IDEAS, INDUSTRIES, type AnalyzeResult, type IdeaDetail } from "@/lib/types";

export default function AnalyzePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [builderMode, setBuilderMode] = useState<"quick" | "guided">("quick");
  const [title, setTitle] = useState("");
  const [idea, setIdea] = useState("");
  const [wizProblem, setWizProblem] = useState("");
  const [wizSolution, setWizSolution] = useState("");
  const [wizDifferentiator, setWizDifferentiator] = useState("");
  const [wizMonetization, setWizMonetization] = useState("");

  const [industry, setIndustry] = useState("");
  const [audience, setAudience] = useState("");
  const [country, setCountry] = useState("");
  const [saveToWorkspace, setSaveToWorkspace] = useState(true);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [savedIdeaId, setSavedIdeaId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/analyze");
    }
  }, [authLoading, user, router]);

  const composedGuidedPitch = [
    wizProblem.trim() ? `Problem: ${wizProblem.trim()}` : "",
    wizSolution.trim() ? `Solution: ${wizSolution.trim()}` : "",
    wizDifferentiator.trim() ? `Differentiation: ${wizDifferentiator.trim()}` : "",
    wizMonetization.trim() ? `Revenue Model: ${wizMonetization.trim()}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const effectiveIdea = builderMode === "guided" ? composedGuidedPitch : idea.trim();

  const applyExample = (example: (typeof EXAMPLE_IDEAS)[number]) => {
    setBuilderMode("quick");
    setTitle(example.title);
    setIdea(example.idea);
    setIndustry(example.industry);
    setAudience(example.audience);
    setCountry(example.country);
    setError(null);
  };

  const handleClear = () => {
    setTitle("");
    setIdea("");
    setWizProblem("");
    setWizSolution("");
    setWizDifferentiator("");
    setWizMonetization("");
    setIndustry("");
    setAudience("");
    setCountry("");
    setResult(null);
    setSavedIdeaId(null);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveIdea || !user) return;

    setLoading(true);
    setResult(null);
    setSavedIdeaId(null);
    setError(null);

    try {
      if (saveToWorkspace) {
        const created = await apiFetch<IdeaDetail>("/ideas", {
          method: "POST",
          body: JSON.stringify({
            title: title.trim(),
            idea: effectiveIdea,
            industry,
            target_audience: audience.trim(),
            country: country.trim(),
          }),
        });
        const latest = created.versions[0];
        if (latest) {
          setResult(latest);
          setSavedIdeaId(created.id);
        }
      } else {
        const data = await apiFetch<AnalyzeResult>("/analyze", {
          method: "POST",
          body: JSON.stringify({
            idea: effectiveIdea,
            industry,
            target_audience: audience.trim(),
            country: country.trim(),
          }),
        });
        setResult(data);
      }
    } catch (err) {
      setError(formatNetworkError(err));
    } finally {
      setLoading(false);
    }
  };

  const hasFormContent = Boolean(
    title ||
      idea ||
      wizProblem ||
      wizSolution ||
      wizDifferentiator ||
      wizMonetization ||
      industry ||
      audience ||
      country ||
      result
  );

  if (authLoading || !user) {
    return (
      <>
        <Head>
          <title>Analyze Idea — LaunchLab</title>
        </Head>
        <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
          <div className="text-sm text-slate-400">Checking your session...</div>
        </main>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Analyze Idea — LaunchLab</title>
        <meta
          name="description"
          content="Submit your startup idea for 5-pillar scoring, Lean Canvas generation, and a 14-day MVP validation plan."
        />
      </Head>

      <main className="min-h-[calc(100vh-4rem)] flex flex-col items-center px-4 py-12">
        <header className="text-center mb-8 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Analyze Your Startup Idea
          </h1>
          <p className="text-slate-400 mt-2 text-base">
            Pitch your concept or use the Guided Builder to generate your score, Lean Canvas, and validation checklist.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5"
        >
          {/* Mode Switcher + Quick-fill examples */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
            <div className="inline-flex rounded-xl bg-slate-950/50 p-1 border border-white/10 self-start">
              <button
                type="button"
                onClick={() => setBuilderMode("quick")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  builderMode === "quick"
                    ? "bg-violet-600 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Quick Pitch
              </button>
              <button
                type="button"
                onClick={() => setBuilderMode("guided")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  builderMode === "guided"
                    ? "bg-violet-600 text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Guided Builder
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400 mr-1">Examples:</span>
              {EXAMPLE_IDEAS.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  onClick={() => applyExample(example)}
                  className="text-xs px-2.5 py-1 rounded-full bg-white/5 hover:bg-violet-500/20 border border-white/10 hover:border-violet-400/40 text-slate-300 hover:text-white transition-colors"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-200 mb-1.5">
              Project Name <span className="text-xs text-slate-400">(optional)</span>
            </label>
            <input
              id="title"
              placeholder="e.g. PayFlow for Freelancers"
              className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {builderMode === "quick" ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="idea" className="block text-sm font-medium text-slate-200">
                  Startup Idea <span className="text-rose-400">*</span>
                </label>
                <span className="text-xs text-slate-400">{idea.trim().length} chars</span>
              </div>
              <textarea
                id="idea"
                rows={4}
                placeholder="Describe the problem you solve, your product, and how it makes money..."
                className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-y min-h-[112px]"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                required
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label htmlFor="wiz-problem" className="block text-sm font-medium text-slate-200 mb-1">
                  1. What painful problem exists today? <span className="text-rose-400">*</span>
                </label>
                <input
                  id="wiz-problem"
                  required
                  placeholder="e.g. College students waste hours finding verified affordable internships."
                  value={wizProblem}
                  onChange={(e) => setWizProblem(e.target.value)}
                  className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div>
                <label htmlFor="wiz-solution" className="block text-sm font-medium text-slate-200 mb-1">
                  2. What is your product or solution? <span className="text-rose-400">*</span>
                </label>
                <input
                  id="wiz-solution"
                  required
                  placeholder="e.g. A micro-internship marketplace matching students with 2-week startup projects."
                  value={wizSolution}
                  onChange={(e) => setWizSolution(e.target.value)}
                  className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="wiz-diff" className="block text-sm font-medium text-slate-200 mb-1">
                    3. Why is yours better?
                  </label>
                  <input
                    id="wiz-diff"
                    placeholder="e.g. Verified skill portfolios instead of resumes"
                    value={wizDifferentiator}
                    onChange={(e) => setWizDifferentiator(e.target.value)}
                    className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label htmlFor="wiz-rev" className="block text-sm font-medium text-slate-200 mb-1">
                    4. How will it make money?
                  </label>
                  <input
                    id="wiz-rev"
                    placeholder="e.g. Employers pay a $49 listing or hiring fee"
                    value={wizMonetization}
                    onChange={(e) => setWizMonetization(e.target.value)}
                    className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>
              {composedGuidedPitch && (
                <div className="bg-slate-950/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-300">
                  <span className="font-semibold text-violet-300">Composed Pitch Preview: </span>
                  {composedGuidedPitch}
                </div>
              )}
            </div>
          )}

          {/* Industry */}
          <div>
            <label htmlFor="industry" className="block text-sm font-medium text-slate-200 mb-1.5">
              Industry
            </label>
            <div className="relative">
              <select
                id="industry"
                className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 pr-10 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 appearance-none cursor-pointer"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
              >
                <option value="" className="bg-slate-900 text-slate-400">
                  Select an industry (optional)
                </option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind} className="bg-slate-900 text-white">
                    {ind}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>

          {/* Audience + Country row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="audience" className="block text-sm font-medium text-slate-200 mb-1.5">
                Target Audience
              </label>
              <input
                id="audience"
                placeholder="e.g. Small business owners"
                className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-slate-200 mb-1.5">
                Target Country / Market
              </label>
              <input
                id="country"
                placeholder="e.g. India, USA, UK"
                className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={saveToWorkspace}
              onChange={(e) => setSaveToWorkspace(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-slate-950 text-violet-500 focus:ring-violet-500"
            />
            Save this idea to my Workspace so I can iterate and chat with the AI Mentor
          </label>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={loading || !effectiveIdea}
              className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg shadow-violet-950/40"
            >
              {loading ? (
                <>
                  <span className="inline-block h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Validating...
                </>
              ) : saveToWorkspace ? (
                "Validate & Save to Workspace"
              ) : (
                "Validate Idea"
              )}
            </button>
            {hasFormContent && (
              <button
                type="button"
                onClick={handleClear}
                disabled={loading}
                className="sm:w-auto px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-sm font-medium transition-colors disabled:opacity-50"
              >
                Clear
              </button>
            )}
          </div>
        </form>

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="w-full max-w-2xl mt-5 bg-rose-500/10 border border-rose-500/30 rounded-2xl px-5 py-3.5 text-rose-300 text-sm flex items-start gap-2.5"
          >
            <span className="mt-0.5 font-bold text-rose-400">!</span>
            <span>{error}</span>
          </div>
        )}

        {result && (
          <section aria-live="polite" className="w-full max-w-2xl mt-10">
            <AnalysisView
              result={result}
              extraHeaderAction={
                savedIdeaId ? (
                  <button
                    type="button"
                    onClick={() => router.push(`/ideas/${savedIdeaId}`)}
                    className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors"
                  >
                    Open in Workspace →
                  </button>
                ) : null
              }
            />
          </section>
        )}
      </main>
    </>
  );
}
