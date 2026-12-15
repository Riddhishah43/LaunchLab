import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

const SCORE_TIERS = [
  {
    range: "75 – 100",
    label: "Promising",
    color: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    description:
      "Clear problem, defined early adopter, credible market opportunity, and realistic path to monetization. Ready for customer interviews and an MVP pilot.",
  },
  {
    range: "50 – 74",
    label: "Needs refinement",
    color: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    description:
      "Solid core direction, but one or more areas—such as differentiation, target niche, or pricing—need sharpening before investing build time.",
  },
  {
    range: "0 – 49",
    label: "Underdeveloped",
    color: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    description:
      "The concept is still too broad or missing key context (who feels the pain, why now, or how it earns revenue). Use Guided Builder to clarify.",
  },
];

const GLOSSARY_TERMS = [
  {
    term: "TAM (Total Addressable Market)",
    meaning:
      "The total annual revenue opportunity available if a product captured 100% of its target market globally or regionally. Useful for understanding scale potential, not Year-1 revenue.",
  },
  {
    term: "Concierge MVP",
    meaning:
      "Delivering your product's core outcome manually behind the scenes (using spreadsheets, WhatsApp, or email) for your first 3–10 users before writing automation code.",
  },
  {
    term: "Lean Canvas",
    meaning:
      "A 1-page, 9-block business model blueprint covering Problem, Solution, Unique Value Proposition, Unfair Advantage, Customer Segments, Channels, Key Metrics, Revenue, and Costs.",
  },
  {
    term: "CAC (Customer Acquisition Cost)",
    meaning:
      "The average marketing and sales cost required to win one paying customer. Keeping CAC well below LTV is critical for sustainable growth.",
  },
  {
    term: "LTV (Lifetime Value)",
    meaning:
      "The total net revenue you expect to earn from a single customer over the entire time they stay subscribed or buy from you.",
  },
  {
    term: "Defensibility / Moat",
    meaning:
      "What stops competitors from copying you overnight—such as proprietary data, network effects, switching costs, deep workflow integrations, or community trust.",
  },
  {
    term: "Customer Discovery",
    meaning:
      "Structured interviews focused on understanding a user's past behavior and real pain points without pitching your idea first.",
  },
  {
    term: "Beachhead Market",
    meaning:
      "A narrow, specific starting niche (e.g., 'boutique design agencies in India') you dominate first before expanding to broader segments.",
  },
];

export default function HowItWorksPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");

  const filteredTerms = GLOSSARY_TERMS.filter(
    (item) =>
      item.term.toLowerCase().includes(query.trim().toLowerCase()) ||
      item.meaning.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
      <Head>
        <title>How It Works &amp; Founder Glossary — LaunchLab</title>
        <meta
          name="description"
          content="Understand our 5-pillar startup evaluation rubric, 923-startup dataset benchmark, and key startup terminology for young innovators."
        />
      </Head>

      <main className="max-w-5xl mx-auto px-4 py-12 space-y-14">
        <header className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-widest text-violet-300">
            Methodology &amp; Learning Hub
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white mt-2">
            How LaunchLab Works
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg leading-relaxed">
            Every evaluation combines structured startup analysis across five readiness pillars
            with historical category benchmarks from 923 real startups—so young innovators learn
            *why* an idea scores the way it does and what to test next.
          </p>
        </header>

        {/* Scoring Tiers */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">Viability Score Tiers</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SCORE_TIERS.map((tier) => (
              <div
                key={tier.label}
                className="bg-white/[0.06] border border-white/10 rounded-2xl p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-extrabold text-white">{tier.range}</span>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${tier.color}`}>
                    {tier.label}
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{tier.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Two Engines Explained */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white/[0.05] border border-white/10 rounded-2xl p-6 space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Primary Engine
            </span>
            <h2 className="text-lg font-bold text-white">AI Startup Evaluation &amp; Mentor</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Analyzes your pitch across Problem Clarity, Market Potential, Differentiation,
              Execution Feasibility, and Monetization—then generates a 9-block Lean Canvas,
              discovery interview script, and 14-day MVP checklist tailored to your market.
            </p>
          </div>

          <div className="bg-white/[0.05] border border-white/10 rounded-2xl p-6 space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Empirical Fallback
            </span>
            <h2 className="text-lg font-bold text-white">923-Startup Dataset Benchmark</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Whenever external AI services are offline or unconfigured, the platform runs a
              deterministic benchmark against 923 historical startups across industries, surfacing
              category acquisition rates, median funding raised, and comparable companies.
            </p>
          </div>
        </section>

        {/* Startup Glossary */}
        <section id="glossary" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Young Founder&apos;s Glossary</h2>
              <p className="text-sm text-slate-400 mt-1">
                Plain-English definitions of the core terms you&apos;ll see in your reports.
              </p>
            </div>
            <input
              type="search"
              placeholder="Search terms (e.g. TAM, MVP, CAC)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="sm:w-72 bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTerms.map((item) => (
              <div
                key={item.term}
                className="bg-white/[0.05] border border-white/10 rounded-2xl p-5 space-y-1.5"
              >
                <h3 className="text-base font-bold text-violet-200">{item.term}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.meaning}</p>
              </div>
            ))}
            {filteredTerms.length === 0 && (
              <p className="text-sm text-slate-400">No matching glossary terms found.</p>
            )}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="bg-gradient-to-r from-violet-600/20 to-fuchsia-600/20 border border-violet-400/20 rounded-3xl p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Put these concepts into practice</h2>
            <p className="text-sm text-slate-300 mt-1">
              Sign in to analyze your startup idea and build your first Lean Canvas.
            </p>
          </div>
          <Link
            href={user ? "/analyze" : "/register"}
            className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-sm font-semibold text-white transition-all"
          >
            {user ? "Open Analyzer →" : "Create Free Account →"}
          </Link>
        </section>
      </main>
    </>
  );
}
