export default function MilestoneTracker({
  versionCount,
  mentorMessageCount,
  isPublic,
}: {
  versionCount: number;
  mentorMessageCount: number;
  isPublic: boolean;
}) {
  const milestones = [
    {
      step: "01",
      title: "Idea Framed",
      hint: "Initial viability analysis & Lean Canvas generated",
      done: versionCount >= 1,
    },
    {
      step: "02",
      title: "Pitch Iterated",
      hint: "Refined concept across 2+ scored versions",
      done: versionCount >= 2,
    },
    {
      step: "03",
      title: "Mentor Reviewed",
      hint: "Consulted the AI Startup Mentor on strategy",
      done: mentorMessageCount >= 1,
    },
    {
      step: "04",
      title: "Showcase Ready",
      hint: "Published to LaunchLab Community for peer feedback",
      done: isPublic,
    },
  ];

  const completed = milestones.filter((m) => m.done).length;

  return (
    <section className="bg-white/[0.06] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
            Accelerator Milestone Journey
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Track your progress from initial idea to community-validated concept.
          </p>
        </div>
        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white">
          {completed}/4 Complete
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {milestones.map((m) => (
          <div
            key={m.step}
            className={`rounded-xl p-3.5 border transition-colors ${
              m.done
                ? "bg-emerald-500/10 border-emerald-500/30"
                : "bg-slate-950/40 border-white/10"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold text-slate-400">STEP {m.step}</span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  m.done
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-white/5 text-slate-400"
                }`}
              >
                {m.done ? "Done" : "Pending"}
              </span>
            </div>
            <div className="text-sm font-bold text-white mt-1.5">{m.title}</div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{m.hint}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
