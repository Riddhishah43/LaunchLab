import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";

const PLATFORM_METRICS = [
  { value: "923", label: "Real Startups Benchmarked" },
  { value: "5", label: "Readiness Pillars Scored" },
  { value: "9-Block", label: "Instant Lean Canvas" },
  { value: "14-Day", label: "Zero-Budget MVP Plan" },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Frame Your Idea",
    description:
      "Start with a freeform pitch or use the Guided Builder to define the problem, solution, differentiation, and revenue model.",
  },
  {
    step: "02",
    title: "Get 5-Pillar Diagnostics",
    description:
      "Receive an AI viability score broken down across Problem Clarity, Market Potential, Differentiation, Feasibility, and Monetization.",
  },
  {
    step: "03",
    title: "Build Your Validation Kit",
    description:
      "Automatically generate a 9-block Lean Canvas, 5 customer-discovery interview questions, and a 14-day zero-budget MVP checklist.",
  },
  {
    step: "04",
    title: "Iterate & Share",
    description:
      "Refine your concept with the AI Startup Mentor across saved versions (v1, v2, v3) and publish to the Community Showcase for peer feedback.",
  },
];

const CORE_CONCEPTS = [
  {
    badge: "Scoring",
    title: "5-Pillar Readiness Engine",
    body: "Instead of a black-box number, every evaluation scores problem urgency, market size (TAM), competitive moat, execution feasibility, and monetization clarity — backed by a 923-startup dataset benchmark.",
  },
  {
    badge: "Strategy",
    title: "Instant 9-Block Lean Canvas",
    body: "Turn a raw idea paragraph into a structured Lean Canvas covering customer segments, unfair advantage, channels, key metrics, and cost/revenue structure in seconds.",
  },
  {
    badge: "Execution",
    title: "14-Day MVP & Interview Kit",
    body: "Young founders often build too soon. Get tailored customer discovery questions and a step-by-step 14-day checklist to validate demand before writing heavy code.",
  },
  {
    badge: "Mentorship",
    title: "Context-Aware AI Startup Mentor",
    body: "Ask follow-up questions inside your idea workspace — from landing your first 10 users to choosing pricing tiers — grounded in your idea's latest risks and strengths.",
  },
  {
    badge: "Progress",
    title: "Versioned Idea Workspace",
    body: "Treat startups as experiments. Save pitches to your personal workspace, iterate on weak spots, and measure score deltas (+pts) from version to version.",
  },
  {
    badge: "Community",
    title: "Peer & Mentor Showcase",
    body: "Opt in to publish your startup card to the Community Showcase, gather upvotes, and receive categorized Strength, Risk, and Suggestion feedback from fellow builders.",
  },
];

const AUDIENCE_PROFILES = [
  {
    title: "Students & Campus Innovators",
    detail:
      "Turn class projects, thesis ideas, or dorm-room concepts into structured startup hypotheses ready for competitions and incubators.",
  },
  {
    title: "First-Time Founders",
    detail:
      "Learn core startup concepts like TAM, CAC, LTV, and concierge MVPs in plain language while testing your first venture.",
  },
  {
    title: "Hackathon & Weekend Builders",
    detail:
      "Stress-test problem-solution fit and generate a crisp one-page Lean Canvas before committing weeks of engineering time.",
  },
];

const FAQS = [
  {
    q: "Why do I need an account to analyze my idea?",
    a: "Signing in connects every evaluation to your private Workspace so you can save versions (v1, v2, v3), chat with the AI Startup Mentor, and track how your score improves as you refine your pitch.",
  },
  {
    q: "Are my startup ideas kept private by default?",
    a: "Yes. Every idea you analyze and save is private to your account. Nothing appears in the Community Showcase unless you explicitly click 'Publish to Community'.",
  },
  {
    q: "How is the viability score calculated?",
    a: "Each analysis evaluates five pillars—Problem Clarity, Market Potential, Differentiation, Execution Feasibility, and Monetization—using AI analysis, with a deterministic 923-startup dataset fallback if AI services are offline.",
  },
  {
    q: "I'm a student with no coding or business background—can I still use it?",
    a: "Yes. Use the Guided Builder mode to answer four simple prompts in plain English, hover over metric tooltips, and check the Founder Glossary on our How It Works page.",
  },
];

const SAMPLE_PILLARS = [
  { label: "Problem Clarity", score: 88 },
  { label: "Market Potential", score: 82 },
  { label: "Differentiation", score: 76 },
  { label: "Execution Feasibility", score: 86 },
  { label: "Monetization", score: 84 },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [previewTab, setPreviewTab] = useState<"pillars" | "canvas" | "kit">("pillars");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <Head>
        <title>LaunchLab — Test Ideas Like a Founder Before You Build</title>
        <meta
          name="description"
          content="LaunchLab — Test Ideas Like a Founder Before You Build. A startup validation platform for young innovators with 5-pillar scoring, Lean Canvases, AI mentorship, and community feedback."
        />
      </Head>

      <main>
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 pt-16 pb-12 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-500/10 border border-violet-400/20 text-violet-300 text-xs font-medium mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            LaunchLab • Startup Validation Platform for Young Innovators
          </div>

          <h1 className="hero-gradient-text text-4xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-violet-200 to-cyan-300 bg-clip-text text-transparent leading-tight">
            Test Ideas Like a Founder Before You Build
          </h1>

          <p className="text-slate-300 mt-5 text-base sm:text-xl max-w-2xl mx-auto leading-relaxed">
            LaunchLab helps students and first-time founders turn rough concepts into
            validated startup blueprints — with 5-pillar scoring, Lean Canvases, AI mentorship,
            and community feedback.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            {user ? (
              <>
                <Link
                  href="/analyze"
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-all"
                >
                  Analyze a Startup Idea →
                </Link>
                <Link
                  href="/dashboard"
                  className="px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-white transition-colors"
                >
                  Open My Workspace
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 transition-all"
                >
                  Create Free Account to Analyze →
                </Link>
                <Link
                  href="/login"
                  className="px-6 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-white transition-colors"
                >
                  Sign In
                </Link>
              </>
            )}
            <Link
              href="/community"
              className="px-5 py-3.5 rounded-xl text-sm font-semibold text-violet-300 hover:text-violet-200 transition-colors"
            >
              Browse Community Pitches
            </Link>
          </div>

          {!user && (
            <p className="text-xs text-slate-400 mt-4">
              Sign in or register for a free innovator account to unlock the Idea Analyzer, Workspace, and AI Mentor.
            </p>
          )}
        </section>

        {/* Metrics Strip */}
        <section className="max-w-5xl mx-auto px-4 pb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {PLATFORM_METRICS.map((m) => (
              <div
                key={m.label}
                className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 text-center"
              >
                <div className="font-mono text-2xl font-extrabold text-white">{m.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{m.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Sample Report Preview */}
        <section className="max-w-5xl mx-auto px-4 py-8">
          <div className="bg-white/[0.05] backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  Interactive Sample Report
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-2">
                  AI Invoice Copilot for Freelancers
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  FinTech • Freelancers &amp; small agencies • India • Score: 83/100 (Promising)
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewTab("pillars")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    previewTab === "pillars"
                      ? "bg-violet-600 text-white"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  5-Pillar Score
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("canvas")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    previewTab === "canvas"
                      ? "bg-violet-600 text-white"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  Lean Canvas
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab("kit")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    previewTab === "kit"
                      ? "bg-violet-600 text-white"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  14-Day MVP Kit
                </button>
              </div>
            </div>

            {previewTab === "pillars" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {SAMPLE_PILLARS.map((p) => (
                  <div key={p.label} className="bg-slate-950/40 border border-white/10 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">{p.label}</span>
                      <span className="font-mono text-white font-bold">{p.score}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: `${p.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {previewTab === "canvas" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-950/40 border border-white/10 rounded-xl p-4">
                  <div className="text-xs font-semibold text-violet-300 mb-1">Problem</div>
                  <p className="text-xs text-slate-300">
                    Freelancers lose hours chasing unpaid milestone invoices and manually copying contract terms.
                  </p>
                </div>
                <div className="bg-slate-950/40 border border-white/10 rounded-xl p-4">
                  <div className="text-xs font-semibold text-violet-300 mb-1">Unique Value Prop</div>
                  <p className="text-xs text-slate-300">
                    Turn any PDF contract into automated milestone invoices and polite WhatsApp reminders in 30 seconds.
                  </p>
                </div>
                <div className="bg-slate-950/40 border border-white/10 rounded-xl p-4">
                  <div className="text-xs font-semibold text-violet-300 mb-1">Revenue Streams</div>
                  <p className="text-xs text-slate-300">
                    Freemium up to 3 invoices/month; $12/mo Pro plan with payment links &amp; tax export.
                  </p>
                </div>
              </div>
            )}

            {previewTab === "kit" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950/40 border border-white/10 rounded-xl p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-violet-300">Sample Discovery Question</div>
                  <p className="text-sm text-slate-200">
                    &ldquo;Tell me about the last time a client paid an invoice late—what did you do to follow up?&rdquo;
                  </p>
                </div>
                <div className="bg-slate-950/40 border border-white/10 rounded-xl p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-300">Week-1 Concierge MVP</div>
                  <p className="text-sm text-slate-200">
                    Day 1-7: Manually generate payment-linked PDF invoices for 5 freelancer peers before automating OCR.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-5xl mx-auto px-4 py-10">
          <div className="text-center mb-8">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-300">
              How It Works
            </h2>
            <p className="text-2xl sm:text-3xl font-bold text-white mt-2">
              From raw idea to validated plan in four steps
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white/[0.05] border border-white/10 rounded-2xl p-5 flex flex-col gap-2"
              >
                <span className="text-xs font-bold text-fuchsia-300 tracking-wider">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Platform Concepts */}
        <section className="max-w-5xl mx-auto px-4 py-10">
          <div className="text-center mb-8">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-300">
              Core Concepts
            </h2>
            <p className="text-2xl sm:text-3xl font-bold text-white mt-2">
              Everything young innovators need to stress-test a startup
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CORE_CONCEPTS.map((concept) => (
              <div
                key={concept.title}
                className="bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-2.5"
              >
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-400/30 text-violet-300">
                  {concept.badge}
                </span>
                <h3 className="text-lg font-bold text-white">{concept.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{concept.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 py-10 space-y-4">
          <div className="text-center mb-6">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-violet-300">FAQ</h2>
            <p className="text-2xl font-bold text-white mt-2">Common Questions</p>
          </div>
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white/[0.05] border border-white/10 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-semibold text-sm text-white hover:bg-white/[0.03] transition-colors"
                >
                  <span>{item.q}</span>
                  <span className="text-violet-300 text-lg">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Who It's For + Bottom CTA */}
        <section className="max-w-5xl mx-auto px-4 pt-6 pb-8">
          <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-7 sm:p-10 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {AUDIENCE_PROFILES.map((profile) => (
                <div key={profile.title} className="space-y-1.5">
                  <h3 className="text-base font-bold text-white">{profile.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{profile.detail}</p>
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Ready to evaluate your startup idea?
                </h3>
                <p className="text-sm text-slate-400">
                  Sign in to access your private workspace, Lean Canvas generator, and AI Mentor.
                </p>
              </div>
              <Link
                href={user ? "/analyze" : "/register"}
                className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-sm font-semibold text-white transition-all"
              >
                {user ? "Launch Analyzer →" : "Sign Up & Start Analyzing →"}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
