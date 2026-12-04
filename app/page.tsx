import Link from "next/link";
import { ShieldCheck, FileText, Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import { getPortalSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let settings = { anonymousOpen: true, evaluationOpen: true };
  let dbWarning = false;

  try {
    settings = await getPortalSettings();
  } catch {
    dbWarning = true;
  }

  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Top Nav */}
      <header className="border-b border-[#262626] bg-[#0A0A0A]/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#5ED84B] flex items-center justify-center text-black font-bold text-sm">
              M
            </div>
            <div>
              <span className="font-bold tracking-tight text-white">ManagingSEO</span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-[#1C1C1C] border border-[#262626] text-[#B3B3B3]">
                Internal Portal
              </span>
            </div>
          </div>
          <Link
            href="/admin"
            className="text-xs text-[#B3B3B3] hover:text-[#5ED84B] transition flex items-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5" />
            Owner Login
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-14 w-full">
        <div className="max-w-2xl mb-12">
          <p className="text-[#5ED84B] text-xs font-semibold uppercase tracking-widest mb-3">
            Year-End Review 2026
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
            Team Feedback &amp; Growth Portal
          </h1>
          <p className="text-[#B3B3B3] text-base leading-relaxed">
            We&apos;ve split our year-end process into two completely separate forms so you can
            share candid feedback about the company without worrying about your personal review,
            and make a clear, structured case for your growth and compensation.
          </p>
        </div>

        {dbWarning && (
          <div className="mb-8 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm">
            Database is not connected yet. Attach a Neon Postgres database in your Vercel project
            Storage tab to enable submissions.
          </div>
        )}

        {/* Two Form Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Card 1: Anonymous */}
          <div className="rounded-2xl bg-[#141414] border border-[#262626] p-7 flex flex-col justify-between hover:border-[#5ED84B]/50 transition">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-xl bg-[#5ED84B]/10 border border-[#5ED84B]/30 flex items-center justify-center text-[#5ED84B]">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    settings.anonymousOpen
                      ? "bg-[#5ED84B]/15 text-[#5ED84B] border border-[#5ED84B]/30"
                      : "bg-red-500/15 text-red-400 border border-red-500/30"
                  }`}
                >
                  {settings.anonymousOpen ? "Open" : "Closed"}
                </span>
              </div>

              <h2 className="text-xl font-semibold text-white mb-2">
                Form 1: Anonymous Culture &amp; Ops Feedback
              </h2>
              <p className="text-[#B3B3B3] text-sm leading-relaxed mb-6">
                Tell us what&apos;s working, where workflows or communication are breaking down,
                and what would make your day-to-day job better.
              </p>

              <ul className="space-y-2 text-xs text-[#B3B3B3] mb-8">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5ED84B] shrink-0" />
                  No name, email, department, or role fields
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5ED84B] shrink-0" />
                  Date-only storage (no exact submission timestamps)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5ED84B] shrink-0" />
                  Reviewed in batch after the submission window closes
                </li>
              </ul>
            </div>

            {settings.anonymousOpen ? (
              <Link
                href="/anonymous"
                className="w-full py-3 px-4 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                Open Anonymous Form
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <button
                disabled
                className="w-full py-3 px-4 rounded-xl bg-[#222222] text-[#737373] font-semibold text-sm cursor-not-allowed"
              >
                Currently Closed
              </button>
            )}
          </div>

          {/* Card 2: Named Evaluation */}
          <div className="rounded-2xl bg-[#141414] border border-[#262626] p-7 flex flex-col justify-between hover:border-[#5ED84B]/50 transition">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-xl bg-white/5 border border-[#262626] flex items-center justify-center text-white">
                  <FileText className="w-6 h-6" />
                </div>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    settings.evaluationOpen
                      ? "bg-[#5ED84B]/15 text-[#5ED84B] border border-[#5ED84B]/30"
                      : "bg-red-500/15 text-red-400 border border-red-500/30"
                  }`}
                >
                  {settings.evaluationOpen ? "Open" : "Closed"}
                </span>
              </div>

              <h2 className="text-xl font-semibold text-white mb-2">
                Form 2: Year-End Self-Evaluation &amp; Increment
              </h2>
              <p className="text-[#B3B3B3] text-sm leading-relaxed mb-6">
                Reflect on your impact this year, how your skills compare to the market, your
                goals for next year, and your compensation expectations.
              </p>

              <ul className="space-y-2 text-xs text-[#B3B3B3] mb-8">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5ED84B] shrink-0" />
                  Named submission — reviewed privately in your 1-on-1
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5ED84B] shrink-0" />
                  Tailored prompts for Team Leads vs. Specialists &amp; Juniors
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#5ED84B] shrink-0" />
                  Structured space to justify your target increment
                </li>
              </ul>
            </div>

            {settings.evaluationOpen ? (
              <Link
                href="/evaluation"
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold text-sm flex items-center justify-center gap-2 transition"
              >
                Open Self-Evaluation
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <button
                disabled
                className="w-full py-3 px-4 rounded-xl bg-[#222222] text-[#737373] font-semibold text-sm cursor-not-allowed"
              >
                Currently Closed
              </button>
            )}
          </div>
        </div>

        {/* How Anonymity Works */}
        <div className="rounded-2xl bg-[#111111] border border-[#262626] p-6">
          <h3 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#5ED84B]" />
            How your privacy is protected on Form 1
          </h3>
          <p className="text-xs text-[#B3B3B3] leading-relaxed">
            In a small agency, asking for your department or job title can reveal who wrote what.
            That&apos;s why Form 1 uses a single shared team passcode, collects zero personal
            identifiers, does not log IP addresses, and stores only the calendar date (never the
            exact minute). Please focus feedback on systems, workflows, and actionable issues so
            we can fix them quickly.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1F1F1F] py-6">
        <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#737373]">
          <span>© {new Date().getFullYear()} ManagingSEO. Internal Team Portal.</span>
          <Link href="/admin" className="hover:text-[#5ED84B] transition">
            Admin Dashboard
          </Link>
        </div>
      </footer>
    </div>
  );
}
