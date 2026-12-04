"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, CheckCircle2, Loader2 } from "lucide-react";

const ANON_DRAFT_KEY = "mseo_anon_draft_v1";

export default function AnonymousFormPage() {
  const [formOpen, setFormOpen] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [verifying, setVerifying] = useState(false);

  const [cultureScore, setCultureScore] = useState<number | null>(null);
  const [keepDoing, setKeepDoing] = useState("");
  const [frustrations, setFrustrations] = useState("");
  const [processBottlenecks, setProcessBottlenecks] = useState("");
  const [collaborationGaps, setCollaborationGaps] = useState("");
  const [toolsAndSupport, setToolsAndSupport] = useState("");
  const [ceoForADay, setCeoForADay] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setFormOpen(data ? Boolean(data.anonymousOpen) : true);
      })
      .catch(() => setFormOpen(true));

    try {
      const saved = sessionStorage.getItem(ANON_DRAFT_KEY);
      if (saved) {
        const draft = JSON.parse(saved);
        if (typeof draft.passcode === "string") setPasscode(draft.passcode);
        if (draft.unlocked) setUnlocked(true);
        if (typeof draft.cultureScore === "number") setCultureScore(draft.cultureScore);
        if (typeof draft.keepDoing === "string") setKeepDoing(draft.keepDoing);
        if (typeof draft.frustrations === "string") setFrustrations(draft.frustrations);
        if (typeof draft.processBottlenecks === "string") {
          setProcessBottlenecks(draft.processBottlenecks);
        }
        if (typeof draft.collaborationGaps === "string") {
          setCollaborationGaps(draft.collaborationGaps);
        }
        if (typeof draft.toolsAndSupport === "string") setToolsAndSupport(draft.toolsAndSupport);
        if (typeof draft.ceoForADay === "string") setCeoForADay(draft.ceoForADay);
        if (typeof draft.additionalNotes === "string") setAdditionalNotes(draft.additionalNotes);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (!unlocked || submitted) return;
    try {
      sessionStorage.setItem(
        ANON_DRAFT_KEY,
        JSON.stringify({
          passcode,
          unlocked,
          cultureScore,
          keepDoing,
          frustrations,
          processBottlenecks,
          collaborationGaps,
          toolsAndSupport,
          ceoForADay,
          additionalNotes,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [
    unlocked,
    submitted,
    passcode,
    cultureScore,
    keepDoing,
    frustrations,
    processBottlenecks,
    collaborationGaps,
    toolsAndSupport,
    ceoForADay,
    additionalNotes,
  ]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setVerifying(true);
    try {
      const res = await fetch("/api/verify-passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode, formType: "anonymous" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid passcode.");
      } else {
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
    if (cultureScore === null) {
      setSubmitError("Please select a Culture Score from 1 to 10.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/anonymous", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passcode,
          cultureScore,
          keepDoing,
          frustrations,
          processBottlenecks,
          collaborationGaps,
          toolsAndSupport,
          ceoForADay,
          additionalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Failed to submit feedback.");
      } else {
        try {
          sessionStorage.removeItem(ANON_DRAFT_KEY);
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
            The Anonymous Culture &amp; Operations Feedback form is not accepting submissions right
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
          <h1 className="text-2xl font-bold text-white mb-2">Feedback Submitted</h1>
          <p className="text-sm text-[#B3B3B3] mb-6 leading-relaxed">
            Thank you for being candid. Your response was saved anonymously with no personal
            identifiers. We will share key themes and an action plan with the team once the window
            closes.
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
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#5ED84B]/15 text-[#5ED84B] border border-[#5ED84B]/30 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% Anonymous
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-10">
        {!unlocked ? (
          <div className="max-w-md mx-auto mt-10 rounded-2xl bg-[#141414] border border-[#262626] p-8">
            <div className="w-11 h-11 rounded-xl bg-[#5ED84B]/10 border border-[#5ED84B]/30 flex items-center justify-center text-[#5ED84B] mb-5">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Enter Team Passcode</h1>
            <p className="text-sm text-[#B3B3B3] mb-6">
              Everyone uses the exact same passcode to unlock Form 1 so your identity is never
              linked to your answers.
            </p>
            <form onSubmit={handleUnlock} className="space-y-4">
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter team passcode"
                className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
              />
              {authError && <p className="text-xs text-red-400">{authError}</p>}
              <button
                type="submit"
                disabled={verifying}
                className="w-full py-3 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : "Unlock Anonymous Form"}
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div>
              <p className="text-[#5ED84B] text-xs font-semibold uppercase tracking-widest mb-2">
                Form 1 of 2
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Anonymous Culture &amp; Operations Feedback
              </h1>
              <p className="text-sm text-[#B3B3B3]">
                Be honest and specific. Focus on systems, workloads, communication, and culture so
                we can make meaningful improvements.
              </p>
            </div>

            {/* Section 1: Culture Score */}
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                1. Work Environment &amp; Culture
              </h2>

              <div>
                <label className="block text-sm font-medium text-white mb-3">
                  On a scale of 1–10, how satisfied are you with the overall work environment and
                  team culture this year? *
                </label>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCultureScore(num)}
                      className={`py-2.5 rounded-lg text-sm font-semibold border transition ${
                        cultureScore === num
                          ? "bg-[#5ED84B] text-black border-[#5ED84B]"
                          : "bg-[#0A0A0A] text-[#B3B3B3] border-[#262626] hover:border-[#5ED84B]/50"
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-[#737373] mt-2">
                  <span>1 — Very Unsatisfied</span>
                  <span>10 — Thriving</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  What is one thing about our office environment or company culture that we should
                  definitely keep? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={keepDoing}
                  onChange={(e) => setKeepDoing(e.target.value)}
                  placeholder="Share what you appreciate most..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  What is currently frustrating you or holding you back from doing your best work? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={frustrations}
                  onChange={(e) => setFrustrations(e.target.value)}
                  placeholder="Workload, unclear priorities, environment, distractions..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>
            </div>

            {/* Section 2: Operations & Collaboration */}
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                2. Operations, Workflows &amp; Collaboration
              </h2>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Where do we waste the most time or effort in our current processes, tools, or
                  task handoffs? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={processBottlenecks}
                  onChange={(e) => setProcessBottlenecks(e.target.value)}
                  placeholder="Task queues, reporting, approvals, client requests..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Are there any communication gaps, handoff issues, or collaboration friction
                  (between individuals or teams) that leadership should know about? *
                </label>
                <p className="text-xs text-[#737373] mb-2">
                  Please focus on specific behaviors or workflow issues and how they impact work.
                </p>
                <textarea
                  required
                  rows={3}
                  value={collaborationGaps}
                  onChange={(e) => setCollaborationGaps(e.target.value)}
                  placeholder="Describe the issue constructively..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>
            </div>

            {/* Section 3: Growth & Facilitation */}
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white border-b border-[#262626] pb-3">
                3. Company Growth &amp; Employee Facilitation
              </h2>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  What tools, training, office perks, or support would make your day-to-day job
                  significantly easier? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={toolsAndSupport}
                  onChange={(e) => setToolsAndSupport(e.target.value)}
                  placeholder="Software, SOPs, hardware, training, office facilities..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  If you were running ManagingSEO for a day, what is one change you would make to
                  help us grow faster or deliver better results for clients? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={ceoForADay}
                  onChange={(e) => setCeoForADay(e.target.value)}
                  placeholder="Your biggest growth or operational idea..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Anything else you want to get off your chest? (Optional)
                </label>
                <textarea
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Optional..."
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
                  Submitting Anonymously...
                </>
              ) : (
                "Submit Anonymous Feedback"
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
