import { useState } from "react";
import type { AnalyzeResult, LeanCanvas, ScoreBreakdown } from "@/lib/types";

const VERDICT_STYLES: Record<string, { text: string; badge: string; stroke: string }> = {
  promising: {
    text: "text-emerald-400",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    stroke: "#34d399",
  },
  "needs refinement": {
    text: "text-amber-400",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    stroke: "#fbbf24",
  },
  underdeveloped: {
    text: "text-rose-400",
    badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    stroke: "#fb7185",
  },
};

const COMPETITION_STYLES: Record<string, string> = {
  low: "text-emerald-400",
  medium: "text-amber-400",
  high: "text-rose-400",
};

const PILLAR_LABELS: Array<{ key: keyof ScoreBreakdown; label: string; tip: string }> = [
  {
    key: "problem_clarity",
    label: "Problem Clarity",
    tip: "How clear, urgent, and specific the customer pain point is.",
  },
  {
    key: "market_potential",
    label: "Market Potential",
    tip: "Size and growth opportunity of the target customer segment.",
  },
  {
    key: "differentiation",
    label: "Differentiation",
    tip: "How distinct your solution is vs. existing alternatives.",
  },
  {
    key: "feasibility",
    label: "Execution Feasibility",
    tip: "How realistically a small team can build and launch an MVP.",
  },
  {
    key: "monetization",
    label: "Monetization",
    tip: "Clarity of how customers pay and unit-economics potential.",
  },
];

const CANVAS_BLOCKS: Array<{ key: keyof LeanCanvas; title: string }> = [
  { key: "problem", title: "1. Problem" },
  { key: "solution", title: "2. Solution" },
  { key: "unique_value_proposition", title: "3. Unique Value Prop" },
  { key: "unfair_advantage", title: "4. Unfair Advantage" },
  { key: "customer_segments", title: "5. Customer Segments" },
  { key: "channels", title: "6. Channels" },
  { key: "key_metrics", title: "7. Key Metrics" },
  { key: "revenue_streams", title: "8. Revenue Streams" },
  { key: "cost_structure", title: "9. Cost Structure" },
];

export function getVerdictStyle(verdict: string) {
  return (
    VERDICT_STYLES[verdict.trim().toLowerCase()] ?? {
      text: "text-slate-300",
      badge: "bg-slate-500/15 text-slate-300 border-slate-500/30",
      stroke: "#a78bfa",
    }
  );
}

export function getCompetitionStyle(level: string) {
  return COMPETITION_STYLES[level.trim().toLowerCase()] ?? "text-slate-200";
}

export function formatReportMarkdown(result: AnalyzeResult): string {
  const strengths = Array.isArray(result.strengths) ? result.strengths : [];
  const risks = Array.isArray(result.risks) ? result.risks : [];
  const suggestions = Array.isArray(result.suggestions) ? result.suggestions : [];
  const details = result.details;

  const lines = [
    `# Startup Validation Report`,
    ``,
    `**Idea:** ${result.idea}`,
    `**Industry:** ${result.industry} | **Audience:** ${result.target_audience} | **Country:** ${result.country}`,
    `**Score:** ${result.score}/100 (${result.verdict})`,
    `**Market Size:** ${result.market_size_estimate} | **Competition:** ${result.competition_level}`,
    ``,
    `## Strengths`,
    ...strengths.map((s) => `- ${s}`),
    ``,
    `## Risks`,
    ...risks.map((r) => `- ${r}`),
    ``,
    `## Suggestions`,
    ...suggestions.map((s) => `- ${s}`),
  ];

  if (details?.target_persona) {
    lines.push(``, `## Target Persona`, details.target_persona);
  }
  if (details?.suggested_mvp) {
    lines.push(``, `## Suggested MVP`, details.suggested_mvp);
  }
  if (details?.lean_canvas) {
    lines.push(``, `## Lean Canvas`);
    for (const block of CANVAS_BLOCKS) {
      const val = details.lean_canvas[block.key];
      if (val) lines.push(`- **${block.title}:** ${val}`);
    }
  }
  if (Array.isArray(details?.interview_questions) && details.interview_questions.length > 0) {
    lines.push(``, `## Customer Discovery Questions`);
    details.interview_questions.forEach((q, idx) => lines.push(`${idx + 1}. ${q}`));
  }
  if (Array.isArray(details?.mvp_checklist) && details.mvp_checklist.length > 0) {
    lines.push(``, `## 14-Day MVP Validation Checklist`);
    details.mvp_checklist.forEach((step) => lines.push(`- [ ] ${step}`));
  }

  return lines.join("\n");
}

export default function AnalysisView({
  result,
  versionLabel,
  extraHeaderAction,
}: {
  result: AnalyzeResult;
  versionLabel?: string;
  extraHeaderAction?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "canvas" | "kit">("overview");
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  const verdictStyle = getVerdictStyle(result.verdict);
  const strengths = Array.isArray(result.strengths) ? result.strengths : [];
  const risks = Array.isArray(result.risks) ? result.risks : [];
  const suggestions = Array.isArray(result.suggestions) ? result.suggestions : [];
  const details = result.details;
  const breakdown = details?.score_breakdown;
  const leanCanvas = details?.lean_canvas;
  const interviewQuestions = Array.isArray(details?.interview_questions)
    ? details.interview_questions
    : [];
  const mvpChecklist = Array.isArray(details?.mvp_checklist) ? details.mvp_checklist : [];
  const comparableStartups = Array.isArray(details?.comparable_startups)
    ? details.comparable_startups
    : [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatReportMarkdown(result));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-4">
      {/* Summary Header */}
      <div className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {versionLabel && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-400/30">
                {versionLabel}
              </span>
            )}
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                result.analysis_mode === "local_dataset"
                  ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                  : "bg-violet-500/15 text-violet-300 border-violet-400/30"
              }`}
            >
              {result.analysis_mode === "local_dataset" ? "Dataset Benchmark" : "AI Analysis"}
            </span>
            <span className="text-xs text-slate-400">
              {result.industry} • {result.target_audience} • {result.country}
            </span>
          </div>
          <p className="text-sm text-slate-200">{result.idea}</p>
        </div>
        <div className="shrink-0 flex flex-wrap items-center gap-2 self-start sm:self-center">
          {extraHeaderAction}
          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors print:hidden"
          >
            Print / PDF
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors print:hidden"
          >
            {copied ? "Copied!" : "Copy Report"}
          </button>
        </div>
      </div>

      {/* Score + Meta row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ResultCard
          title="Viability Score"
          tooltip="Overall 0-100 readiness score combining problem clarity, market size, differentiation, and monetization."
          delay={50}
        >
          <ScoreGauge score={result.score} verdict={result.verdict} style={verdictStyle} />
        </ResultCard>

        <ResultCard
          title="Market Size"
          tooltip="TAM (Total Addressable Market): total annual revenue opportunity if you reached 100% of the market."
          delay={120}
        >
          <div className="flex flex-col items-center justify-center min-h-[84px] text-center">
            <span className="font-mono text-2xl font-bold text-violet-300">
              {result.market_size_estimate}
            </span>
            <span className="text-xs text-slate-400 mt-1">Total Addressable Market</span>
          </div>
        </ResultCard>

        <ResultCard
          title="Competition"
          tooltip="How crowded this category is today. High density means you need a sharper niche or moat."
          delay={190}
        >
          <div className="flex flex-col items-center justify-center min-h-[84px] text-center">
            <span className={`text-2xl font-bold ${getCompetitionStyle(result.competition_level)}`}>
              {result.competition_level}
            </span>
            <span className="text-xs text-slate-400 mt-1">Market density</span>
          </div>
        </ResultCard>
      </div>

      {/* 5-Pillar Score Breakdown */}
      {breakdown && (
        <div className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-5 animate-fade-in">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
            5-Pillar Readiness Breakdown
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PILLAR_LABELS.map(({ key, label, tip }) => {
              const val = Math.max(0, Math.min(100, Number(breakdown[key]) || 0));
              const barColor =
                val >= 75 ? "bg-emerald-400" : val >= 50 ? "bg-amber-400" : "bg-rose-400";
              return (
                <div key={key} className="space-y-1.5" title={tip}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">{label}</span>
                    <span className="font-mono text-white font-bold">{val}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-500`}
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Strengths / Risks / Suggestions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ListCard title="Strengths" items={strengths} color="emerald" delay={220} />
        <ListCard title="Risks" items={risks} color="rose" delay={270} />
        <ListCard title="Suggestions" items={suggestions} color="violet" delay={320} />
      </div>

      {/* Deep Young-Innovator Kit Tabs */}
      {(details?.target_persona || leanCanvas || interviewQuestions.length > 0) && (
        <div className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex flex-wrap gap-2">
              <TabButton
                active={activeTab === "overview"}
                onClick={() => setActiveTab("overview")}
                label="MVP & Persona"
              />
              <TabButton
                active={activeTab === "canvas"}
                onClick={() => setActiveTab("canvas")}
                label="Lean Canvas"
              />
              <TabButton
                active={activeTab === "kit"}
                onClick={() => setActiveTab("kit")}
                label="Validation Kit"
              />
            </div>
            <span className="text-xs text-slate-400">
              Founder Toolkit
            </span>
          </div>

          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {details?.target_persona && (
                  <div className="bg-slate-950/40 border border-white/10 rounded-xl p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-300 mb-1.5">
                      Ideal Early Adopter
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {details.target_persona}
                    </p>
                  </div>
                )}
                {details?.suggested_mvp && (
                  <div className="bg-slate-950/40 border border-white/10 rounded-xl p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-1.5">
                      Week-1 MVP Strategy
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {details.suggested_mvp}
                    </p>
                  </div>
                )}
              </div>

              {comparableStartups.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                    Comparable Startups in Dataset
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {comparableStartups.map((company, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-950/40 border border-white/10 rounded-xl p-3.5"
                      >
                        <div className="font-semibold text-sm text-white truncate">
                          {company.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          {company.category} • Raised {company.funding}
                        </div>
                        <span className="inline-block mt-2 text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300 capitalize">
                          {company.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "canvas" && leanCanvas && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CANVAS_BLOCKS.map((block) => (
                <div
                  key={block.key}
                  className="bg-slate-950/40 border border-white/10 rounded-xl p-3.5"
                >
                  <div className="text-xs font-semibold text-violet-300 mb-1">{block.title}</div>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {leanCanvas[block.key] || "—"}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "kit" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-300 mb-3">
                  5 Customer Discovery Questions
                </h4>
                <ol className="space-y-2.5">
                  {interviewQuestions.map((q, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-200 bg-slate-950/40 border border-white/10 rounded-xl p-3"
                    >
                      <span className="text-xs font-bold text-violet-300 mt-0.5">{idx + 1}.</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-3">
                  14-Day Validation Checklist
                </h4>
                <div className="space-y-2.5">
                  {mvpChecklist.map((step, idx) => {
                    const checked = Boolean(checkedSteps[idx]);
                    return (
                      <label
                        key={idx}
                        className={`flex items-start gap-3 text-sm p-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200 line-through"
                            : "bg-slate-950/40 border-white/10 text-slate-200 hover:bg-white/5"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="mt-1 h-4 w-4 rounded border-white/20 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                        />
                        <span>{step}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {result.note && <p className="text-xs text-slate-400 text-center pt-1">{result.note}</p>}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
        active
          ? "bg-violet-600 text-white"
          : "bg-white/5 hover:bg-white/10 text-slate-300"
      }`}
    >
      {label}
    </button>
  );
}

export function ScoreGauge({
  score,
  verdict,
  style,
}: {
  score: number;
  verdict: string;
  style: { text: string; badge: string; stroke: string };
}) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center min-h-[84px]">
      <div className="relative flex items-center justify-center">
        <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="7"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={style.stroke}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className="font-mono absolute text-lg font-extrabold text-white">{clamped}</span>
      </div>
      <span className={`mt-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${style.badge}`}>
        {verdict}
      </span>
    </div>
  );
}

function ResultCard({
  title,
  tooltip,
  delay,
  children,
}: {
  title: string;
  tooltip?: string;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-5 animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </h3>
        {tooltip && (
          <span
            title={tooltip}
            aria-label={tooltip}
            className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white/20 text-[10px] text-slate-400 cursor-help"
          >
            ?
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function ListCard({
  title,
  items,
  color,
  delay,
}: {
  title: string;
  items: string[];
  color: "emerald" | "rose" | "violet";
  delay: number;
}) {
  const dot = {
    emerald: "bg-emerald-400",
    rose: "bg-rose-400",
    violet: "bg-violet-400",
  };
  return (
    <div
      className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-5 min-h-[140px] animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
        {title}
      </h3>
      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-200 leading-relaxed">
              <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot[color]}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">No items provided.</p>
      )}
    </div>
  );
}
