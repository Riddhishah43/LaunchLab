import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-950/60 backdrop-blur-md mt-16 print:hidden">
      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div className="sm:col-span-2 space-y-3">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 flex items-center justify-center text-xs font-extrabold text-white">
              LL
            </span>
            <span className="font-bold text-white tracking-tight">LaunchLab</span>
          </Link>
          <p className="text-xs font-semibold text-violet-300">
            Test Ideas Like a Founder Before You Build.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
            A startup validation workspace built for young innovators, students, and first-time
            founders to test ideas, build Lean Canvases, and validate demand before writing code.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Platform
          </h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Overview
              </Link>
            </li>
            <li>
              <Link href="/analyze" className="hover:text-white transition-colors">
                Analyze Idea
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-white transition-colors">
                My Workspace
              </Link>
            </li>
            <li>
              <Link href="/community" className="hover:text-white transition-colors">
                Community Showcase
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Resources
          </h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/how-it-works" className="hover:text-white transition-colors">
                How Scoring Works
              </Link>
            </li>
            <li>
              <Link href="/how-it-works#glossary" className="hover:text-white transition-colors">
                Founder Glossary
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-white transition-colors">
                Create Free Account
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white transition-colors">
                Sign In
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            © {new Date().getFullYear()} LaunchLab — Test Ideas Like a Founder Before You Build.
          </span>
          <span>5-Pillar Readiness • Lean Canvas • AI Startup Mentor</span>
        </div>
      </div>
    </footer>
  );
}
