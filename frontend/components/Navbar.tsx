import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export default function Navbar() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [router.pathname]);

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      active ? "bg-white/10 text-white" : "text-slate-300 hover:text-white hover:bg-white/5"
    }`;

  const handleSignOut = () => {
    logout();
    setMobileOpen(false);
    if (
      router.pathname === "/analyze" ||
      router.pathname === "/dashboard" ||
      router.pathname.startsWith("/ideas/")
    ) {
      router.push("/");
    }
  };

  return (
    <nav className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/75 backdrop-blur-lg print:hidden">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 flex items-center justify-center text-xs font-extrabold text-white shadow-md shadow-indigo-950/50 tracking-tight">
              LL
            </span>
            <span className="font-bold text-white tracking-tight group-hover:text-violet-200 transition-colors">
              LaunchLab
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link href="/" className={navLinkClass(router.pathname === "/")}>
              Overview
            </Link>
            <Link href="/how-it-works" className={navLinkClass(router.pathname === "/how-it-works")}>
              How It Works
            </Link>
            <Link href="/analyze" className={navLinkClass(router.pathname === "/analyze")}>
              Analyze Idea
            </Link>
            <Link
              href="/dashboard"
              className={navLinkClass(
                router.pathname === "/dashboard" || router.pathname.startsWith("/ideas/")
              )}
            >
              My Workspace
            </Link>
            <Link
              href="/community"
              className={navLinkClass(router.pathname.startsWith("/community"))}
            >
              Community
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "Clean Studio (Light)" : "Midnight Studio (Dark)"}`}
            className="p-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
          >
            {theme === "dark" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            )}
          </button>

          {loading ? (
            <div className="h-8 w-24 rounded-lg bg-white/5 animate-pulse" />
          ) : user ? (
            <>
              <div className="hidden md:flex flex-col items-end leading-tight mr-1">
                <span className="text-xs font-semibold text-white">{user.name}</span>
                <span className="text-[11px] text-violet-300">{user.stage}</span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="hidden sm:inline-flex px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-sm font-semibold text-white transition-all"
              >
                Join Free
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-slate-950/95 px-4 py-4 space-y-2">
          <Link href="/" className={`block ${navLinkClass(router.pathname === "/")}`}>
            Overview
          </Link>
          <Link
            href="/how-it-works"
            className={`block ${navLinkClass(router.pathname === "/how-it-works")}`}
          >
            How It Works
          </Link>
          <Link href="/analyze" className={`block ${navLinkClass(router.pathname === "/analyze")}`}>
            Analyze Idea
          </Link>
          <Link
            href="/dashboard"
            className={`block ${navLinkClass(
              router.pathname === "/dashboard" || router.pathname.startsWith("/ideas/")
            )}`}
          >
            My Workspace
          </Link>
          <Link
            href="/community"
            className={`block ${navLinkClass(router.pathname.startsWith("/community"))}`}
          >
            Community
          </Link>

          <div className="pt-3 mt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            {user ? (
              <>
                <div className="text-xs">
                  <div className="font-semibold text-white">{user.name}</div>
                  <div className="text-violet-300">{user.stage}</div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3.5 py-1.5 rounded-lg border border-white/10 bg-white/5 text-xs font-medium text-slate-200"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 w-full">
                <Link
                  href="/login"
                  className="flex-1 text-center px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-sm font-medium text-slate-200"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="flex-1 text-center px-3 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 text-sm font-semibold text-white"
                >
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
