"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Lock, CheckCircle2, Loader2 } from "lucide-react";

const EVAL_DRAFT_KEY = "mseo_eval_draft_v1";

export default function EvaluationFormPage() {
  const [formOpen, setFormOpen] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [verifying, setVerifying] = useState(false);

  const [employeeName, setEmployeeName] = useState("");
  const [nameLocked, setNameLocked] = useState(false);
  const [roleTrack, setRoleTrack] = useState<"lead" | "specialist_junior">("specialist_junior");
  const [roleTitle, setRoleTitle] = useState("");

  const [topAchievements, setTopAchievements] = useState("");
  const [beyondJd, setBeyondJd] = useState("");
  const [kpiReflection, setKpiReflection] = useState("");
  const [skillsMastered, setSkillsMastered] = useState("");
  const [marketComparison, setMarketComparison] = useState("");
  const [areasToImprove, setAreasToImprove] = useState("");
  const [nextYearGoals, setNextYearGoals] = useState("");
  const [deservesIncrement, setDeservesIncrement] = useState("Yes");
  const [expectedIncrement, setExpectedIncrement] = useState("");
  const [incrementJustification, setIncrementJustification] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setFormOpen(data ? Boolean(data.evaluationOpen) : true);
      })
      .catch(() => setFormOpen(true));

    try {
      const saved = sessionStorage.getItem(EVAL_DRAFT_KEY);
      if (saved) {
        const draft = JSON.parse(saved);
        if (typeof draft.passcode === "string") setPasscode(draft.passcode);
        if (draft.unlocked) setUnlocked(true);
        if (typeof draft.employeeName === "string") setEmployeeName(draft.employeeName);
        if (draft.nameLocked) setNameLocked(true);
        if (draft.roleTrack === "lead" || draft.roleTrack === "specialist_junior") {
          setRoleTrack(draft.roleTrack);
        }
        if (typeof draft.roleTitle === "string") setRoleTitle(draft.roleTitle);
        if (typeof draft.topAchievements === "string") setTopAchievements(draft.topAchievements);
        if (typeof draft.beyondJd === "string") setBeyondJd(draft.beyondJd);
        if (typeof draft.kpiReflection === "string") setKpiReflection(draft.kpiReflection);
        if (typeof draft.skillsMastered === "string") setSkillsMastered(draft.skillsMastered);
        if (typeof draft.marketComparison === "string") setMarketComparison(draft.marketComparison);
        if (typeof draft.areasToImprove === "string") setAreasToImprove(draft.areasToImprove);
        if (typeof draft.nextYearGoals === "string") setNextYearGoals(draft.nextYearGoals);
        if (typeof draft.deservesIncrement === "string") {
          setDeservesIncrement(draft.deservesIncrement);
        }
        if (typeof draft.expectedIncrement === "string") {
          setExpectedIncrement(draft.expectedIncrement);
        }
        if (typeof draft.incrementJustification === "string") {
          setIncrementJustification(draft.incrementJustification);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (!unlocked || submitted) return;
    try {
      sessionStorage.setItem(
        EVAL_DRAFT_KEY,
        JSON.stringify({
          passcode,
          unlocked,
          employeeName,
          nameLocked,
          roleTrack,
          roleTitle,
          topAchievements,
          beyondJd,
          kpiReflection,
          skillsMastered,
          marketComparison,
          areasToImprove,
          nextYearGoals,
          deservesIncrement,
          expectedIncrement,
          incrementJustification,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [
    unlocked,
    submitted,
    passcode,
    employeeName,
    nameLocked,
    roleTrack,
    roleTitle,
    topAchievements,
    beyondJd,
    kpiReflection,
    skillsMastered,
    marketComparison,
    areasToImprove,
    nextYearGoals,
    deservesIncrement,
    expectedIncrement,
    incrementJustification,
  ]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setVerifying(true);
    try {
      const res = await fetch("/api/verify-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode, formType: "evaluation" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid passcode.");
      } else {
        if (data.assignedName) {
          setEmployeeName(data.assignedName);
          setNameLocked(true);
        }
        setUnlocked(true);
      }
    } catch {
      setAuthError("Could not verify passcode. Please try again.");
    } finally {
      setVerifying(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/evaluation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passcode,
          employeeName,
          roleTrack,
          roleTitle,
          topAchievements,
          beyondJd,
          kpiReflection,
          skillsMastered,
          marketComparison,
          areasToImprove,
          nextYearGoals,
          deservesIncrement,
          expectedIncrement,
          incrementJustification,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Failed to submit evaluation.");
      } else {
        try {
          sessionStorage.removeItem(EVAL_DRAFT_KEY);
        } catch {
          // Ignore storage cleanup errors
        }
        setSubmitted(true);
      }
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (formOpen === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#5ED84B]" />
      </div>
    );
  }

  if (!formOpen) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl bg-[#141414] border border-[#262626] p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white mb-2">Form Currently Closed</h1>
          <p className="text-sm text-[#B3B3B3] mb-6 leading-relaxed">
            The Year-End Self-Evaluation &amp; Increment form is not accepting submissions right
            now.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm transition"
          >
            Back to Portal
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl bg-[#141414] border border-[#262626] p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#5ED84B]/15 border border-[#5ED84B]/40 flex items-center justify-center text-[#5ED84B] mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Self-Evaluation Received</h1>
          <p className="text-sm text-[#B3B3B3] mb-6 leading-relaxed">
            Thank you, {employeeName}. Your evaluation and compensation expectations have been
            securely saved and will be discussed privately during your year-end 1-on-1 review.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm transition"
          >
            Back to Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="border-b border-[#262626] bg-[#0A0A0A]/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-[#B3B3B3] hover:text-white flex items-center gap-2 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portal
          </Link>
          <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-white border border-[#262626] flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            Private 1-on-1 Review
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-10">
        {!unlocked ? (
          <div className="max-w-md mx-auto mt-10 rounded-2xl bg-[#141414] border border-[#262626] p-8">
            <div className="w-11 h-11 rounded-xl bg-white/5 border border-[#262626] flex items-center justify-center text-white mb-5">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Enter Access Passcode</h1>
            <p className="text-sm text-[#B3B3B3] mb-6">
              Enter your team or personal passcode to open the Year-End Self-Evaluation &amp;
              Increment form.
            </p>
            <form onSubmit={handleUnlock} className="space-y-4">
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
              />
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={verifying}
                className="w-full py-3 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {verifying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Unlock Self-Evaluation"
                )}
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <p className="text-[#5ED84B] text-xs font-semibold uppercase tracking-widest mb-2">
                Form 2 of 2
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Year-End Self-Evaluation &amp; Increment Review
              </h1>
              <p className="text-sm text-[#B3B3B3] leading-relaxed">
                Evaluate yourself objectively from the perspective of the value you bring to
                ManagingSEO and your skills compared to the market. Be concrete—real examples and
                metrics help us make fair decisions.
              </p>
            </div>

            {/* Section 1: Details */}
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-5">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                1. Your Details
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Full Name *</label>
                  <input
                    type="text"
                    required
                    readOnly={nameLocked}
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    placeholder="e.g., Suhaib / Bilal"
                    className={`w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm ${
                      nameLocked ? "opacity-75 cursor-not-allowed" : ""
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Current Role / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="e.g., SEO Lead, Creative Specialist, Junior SEO"
                    className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Select Your Role Track *
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRoleTrack("lead")}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      roleTrack === "lead"
                        ? "bg-[#5ED84B]/10 border-[#5ED84B] text-white"
                        : "bg-[#0A0A0A] border-[#262626] text-[#B3B3B3] hover:border-[#444]"
                    }`}
                  >
                    <div className="text-sm font-semibold">Team Lead / Strategy</div>
                    <div className="text-xs text-[#B3B3B3] mt-0.5">
                      Owns client retention, account strategy, or team delivery
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoleTrack("specialist_junior")}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      roleTrack === "specialist_junior"
                        ? "bg-[#5ED84B]/10 border-[#5ED84B] text-white"
                        : "bg-[#0A0A0A] border-[#262626] text-[#B3B3B3] hover:border-[#444]"
                    }`}
                  >
                    <div className="text-sm font-semibold">Specialist / Junior / Intern</div>
                    <div className="text-xs text-[#B3B3B3] mt-0.5">
                      Owns execution quality, output, deadlines &amp; skill growth
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Section 2: Value & Impact */}
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                2. Value &amp; Impact Delivered
              </h2>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  What are your top 3 achievements this year? Where did you directly improve client
                  results, save time, or solve a major problem? *
                </label>
                <textarea
                  required
                  rows={4}
                  value={topAchievements}
                  onChange={(e) => setTopAchievements(e.target.value)}
                  placeholder="List specific client wins, deliverables, or numbers..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  {roleTrack === "lead"
                    ? "How did you impact client retention, account performance, and junior team development this year? *"
                    : "How consistent were your delivery quality, deadlines, accuracy (low revisions), and ability to work independently this year? *"}
                </label>
                <textarea
                  required
                  rows={3}
                  value={kpiReflection}
                  onChange={(e) => setKpiReflection(e.target.value)}
                  placeholder={
                    roleTrack === "lead"
                      ? "Share examples of retained accounts, performance lifts, or mentoring..."
                      : "Share examples of reliable execution, fast turnarounds, or taking ownership..."
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  In what ways did you go beyond your core job description this year? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={beyondJd}
                  onChange={(e) => setBeyondJd(e.target.value)}
                  placeholder="Covering extra workload, helping another team, improving SOPs..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>
            </div>

            {/* Section 3: Skills & Market Value */}
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                3. Skills &amp; Market Comparison
              </h2>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  What new skills, tools, or responsibilities have you mastered this year? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={skillsMastered}
                  onChange={(e) => setSkillsMastered(e.target.value)}
                  placeholder="New platforms, technical skills, client communication, AI workflows..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  How do you evaluate your current skill set and output compared to industry/market
                  standards for your role? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={marketComparison}
                  onChange={(e) => setMarketComparison(e.target.value)}
                  placeholder="Be honest about where you stand relative to market peers..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>
            </div>

            {/* Section 4: Reflection & Next Year */}
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                4. Self-Reflection &amp; Next Year&apos;s Growth
              </h2>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  What is one area where you fell short this year, or a skill you want to improve
                  next year? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={areasToImprove}
                  onChange={(e) => setAreasToImprove(e.target.value)}
                  placeholder="Honest self-reflection shows maturity and helps us support you..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  What bigger responsibilities or projects do you want to own in the coming year? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={nextYearGoals}
                  onChange={(e) => setNextYearGoals(e.target.value)}
                  placeholder="e.g., Leading client calls, managing more accounts, mastering a new channel..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>
            </div>

            {/* Section 5: Compensation & Increment */}
            <div className="rounded-2xl bg-[#141414] border border-[#5ED84B]/30 p-6 space-y-6">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                5. Compensation &amp; Increment Expectations
              </h2>

              <div>
                <label className="block text-sm font-medium text-white mb-3">
                  Based on your impact, ROI, and market positioning this year, what is your
                  compensation expectation for the coming year? *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {["Yes", "Open to discussion", "Not right now"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDeservesIncrement(opt)}
                      className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium border transition ${
                        deservesIncrement === opt
                          ? "bg-[#5ED84B] text-black border-[#5ED84B] font-semibold"
                          : "bg-[#0A0A0A] text-[#B3B3B3] border-[#262626] hover:border-[#5ED84B]/50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Target Increment (Amount or Percentage){" "}
                  {deservesIncrement === "Not right now" ? "(Optional)" : "*"}
                </label>
                <input
                  type="text"
                  required={deservesIncrement !== "Not right now"}
                  value={expectedIncrement}
                  onChange={(e) => setExpectedIncrement(e.target.value)}
                  placeholder={
                    deservesIncrement === "Not right now"
                      ? "Optional (defaults to N/A)"
                      : "e.g., 15% or PKR 25,000 / month"
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1.5">
                  How does your request align with current market standards and the financial value
                  you bring to the company? *
                </label>
                <p className="text-xs text-[#B3B3B3] mb-2 leading-relaxed">
                  As market dynamics and agency profit margins evolve, increments are evaluated
                  based on current market benchmarks and the direct impact you create—such as
                  client retention, revenue growth, efficiency, or profitability—rather than
                  automatic year-over-year adjustments.
                </p>
                <textarea
                  required
                  rows={4}
                  value={incrementJustification}
                  onChange={(e) => setIncrementJustification(e.target.value)}
                  placeholder="Share specific ways your work contributed to client growth, retention, time/cost savings, or overall company profitability, alongside current market benchmarks for your role..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>
            </div>

            {submitError && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Evaluation...
                </>
              ) : (
                "Submit Year-End Self-Evaluation"
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
