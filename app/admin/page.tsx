"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  Download,
  ShieldCheck,
  FileText,
  Trash2,
  Loader2,
  RefreshCw,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Copy,
  Check,
  UserPlus,
} from "lucide-react";

interface AnonymousRow {
  id: number;
  submitted_date: string;
  culture_score: number;
  keep_doing: string;
  frustrations: string;
  process_bottlenecks: string;
  collaboration_gaps: string;
  tools_and_support: string;
  ceo_for_a_day: string;
  additional_notes: string;
}

interface EvaluationRow {
  id: number;
  created_at: string;
  employee_name: string;
  role_track: string;
  role_title: string;
  top_achievements: string;
  beyond_jd: string;
  kpi_reflection: string;
  skills_mastered: string;
  market_comparison: string;
  areas_to_improve: string;
  next_year_goals: string;
  deserves_increment: string;
  expected_increment: string;
  increment_justification: string;
}

interface PortalSettings {
  anonymousOpen: boolean;
  evaluationOpen: boolean;
}

interface PasscodeRow {
  id: number;
  employee_name: string;
  passcode: string;
  created_at: string;
  submitted: boolean;
}

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const lines = [
    headers.map(escapeCsv).join(","),
    ...rows.map((r) => r.map(escapeCsv).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<"anonymous" | "evaluations" | "passcodes">(
    "anonymous"
  );
  const [anonymousList, setAnonymousList] = useState<AnonymousRow[]>([]);
  const [evaluationList, setEvaluationList] = useState<EvaluationRow[]>([]);
  const [passcodeList, setPasscodeList] = useState<PasscodeRow[]>([]);
  const [settings, setSettings] = useState<PortalSettings>({
    anonymousOpen: true,
    evaluationOpen: true,
  });
  const [loadingData, setLoadingData] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [expandedEvalId, setExpandedEvalId] = useState<number | null>(null);

  const [newEmployeeName, setNewEmployeeName] = useState("");
  const [newCustomCode, setNewCustomCode] = useState("");
  const [savingPasscode, setSavingPasscode] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  async function fetchAdminData() {
    setLoadingData(true);
    setAdminError("");
    try {
      const res = await fetch("/api/admin/data", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setAuthenticated(true);
        setAdminError(data.error || "Failed to load dashboard data.");
        return;
      }
      setAuthenticated(true);
      setAnonymousList(data.anonymous || []);
      setEvaluationList(data.evaluations || []);
      setPasscodeList(data.passcodes || []);
      setSettings(data.settings || { anonymousOpen: true, evaluationOpen: true });
    } catch {
      setAdminError("Network error while loading dashboard data.");
      setAuthenticated((prev) => (prev === null ? false : prev));
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    fetchAdminData();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid password.");
      } else {
        setPassword("");
        await fetchAdminData();
      }
    } catch {
      setLoginError("Login failed. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  }

  async function toggleSetting(key: "anonymous_open" | "evaluation_open", nextVal: boolean) {
    setAdminError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value: nextVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error || "Failed to update form availability.");
        return;
      }
      setSettings((prev) => ({
        ...prev,
        [key === "anonymous_open" ? "anonymousOpen" : "evaluationOpen"]: nextVal,
      }));
    } catch {
      setAdminError("Network error while updating form availability.");
    }
  }

  async function handleDelete(table: "anonymous" | "evaluations", id: number) {
    if (!confirm("Delete this submission permanently?")) return;
    setAdminError("");
    try {
      const res = await fetch("/api/admin/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table, id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error || "Failed to delete submission.");
        return;
      }
      await fetchAdminData();
    } catch {
      setAdminError("Network error while deleting submission.");
    }
  }

  function exportAnonymousCsv() {
    downloadCsv(
      `managingseo-anonymous-feedback-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "ID",
        "Date",
        "Culture Score",
        "Keep Doing",
        "Frustrations",
        "Process Bottlenecks",
        "Collaboration Gaps",
        "Tools & Support",
        "CEO For A Day",
        "Additional Notes",
      ],
      anonymousList.map((r) => [
        r.id,
        r.submitted_date,
        r.culture_score,
        r.keep_doing,
        r.frustrations,
        r.process_bottlenecks,
        r.collaboration_gaps,
        r.tools_and_support,
        r.ceo_for_a_day,
        r.additional_notes,
      ])
    );
  }

  function exportEvaluationsCsv() {
    downloadCsv(
      `managingseo-self-evaluations-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "ID",
        "Submitted At",
        "Name",
        "Track",
        "Role Title",
        "Top Achievements",
        "KPI Reflection",
        "Beyond JD",
        "Skills Mastered",
        "Market Comparison",
        "Areas to Improve",
        "Next Year Goals",
        "Deserves Increment",
        "Expected Increment",
        "Justification",
      ],
      evaluationList.map((r) => [
        r.id,
        r.created_at,
        r.employee_name,
        r.role_track,
        r.role_title,
        r.top_achievements,
        r.kpi_reflection,
        r.beyond_jd,
        r.skills_mastered,
        r.market_comparison,
        r.areas_to_improve,
        r.next_year_goals,
        r.deserves_increment,
        r.expected_increment,
        r.increment_justification,
      ])
    );
  }

  async function handleCreatePasscode(e: React.FormEvent) {
    e.preventDefault();
    if (!newEmployeeName.trim()) return;
    setAdminError("");
    setSavingPasscode(true);
    try {
      const res = await fetch("/api/admin/passcodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          employeeName: newEmployeeName.trim(),
          passcode: newCustomCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error || "Failed to create employee passcode.");
        return;
      }
      setNewEmployeeName("");
      setNewCustomCode("");
      await fetchAdminData();
    } catch {
      setAdminError("Network error while creating passcode.");
    } finally {
      setSavingPasscode(false);
    }
  }

  async function handleRegeneratePasscode(id: number, employeeName: string) {
    if (!confirm(`Generate a new passcode for ${employeeName}? The old code will stop working.`)) {
      return;
    }
    setAdminError("");
    try {
      const res = await fetch("/api/admin/passcodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "regenerate", id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error || "Failed to regenerate passcode.");
        return;
      }
      await fetchAdminData();
    } catch {
      setAdminError("Network error while regenerating passcode.");
    }
  }

  async function handleDeletePasscode(id: number, employeeName: string) {
    if (!confirm(`Remove ${employeeName}'s Form 2 passcode?`)) return;
    setAdminError("");
    try {
      const res = await fetch("/api/admin/passcodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error || "Failed to delete passcode.");
        return;
      }
      await fetchAdminData();
    } catch {
      setAdminError("Network error while deleting passcode.");
    }
  }

  async function copyPasscode(id: number, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setAdminError("Could not copy to clipboard.");
    }
  }

  function exportPasscodesCsv() {
    downloadCsv(
      `managingseo-team-passcodes-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Employee Name", "Form 2 Passcode", "Status"],
      passcodeList.map((p) => [p.employee_name, p.passcode, p.submitted ? "Submitted" : "Pending"])
    );
  }

  const avgCulture =
    anonymousList.length > 0
      ? (
          anonymousList.reduce((sum, item) => sum + Number(item.culture_score || 0), 0) /
          anonymousList.length
        ).toFixed(1)
      : "—";

  if (authenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#5ED84B]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl bg-[#141414] border border-[#262626] p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="w-11 h-11 rounded-xl bg-[#5ED84B]/10 border border-[#5ED84B]/30 flex items-center justify-center text-[#5ED84B]">
              <Lock className="w-5 h-5" />
            </div>
            <Link href="/" className="text-xs text-[#B3B3B3] hover:text-white flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Portal
            </Link>
          </div>
          <h1 className="text-xl font-bold text-white mb-2">Owner Dashboard Login</h1>
          <p className="text-sm text-[#B3B3B3] mb-6">
            Enter your <code className="text-[#5ED84B]">ADMIN_PASSWORD</code> to view responses and
            manage forms.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              className="w-full px-4 py-3 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
            />
            {loginError && <p className="text-xs text-red-400">{loginError}</p>}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              {loggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="border-b border-[#262626] bg-[#0A0A0A]/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-8 h-8 rounded-lg bg-[#5ED84B] flex items-center justify-center text-black font-bold text-sm"
            >
              M
            </Link>
            <div>
              <h1 className="font-bold text-white text-sm sm:text-base">
                ManagingSEO Admin Dashboard
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchAdminData}
              className="p-2 rounded-lg bg-[#141414] border border-[#262626] text-[#B3B3B3] hover:text-white transition"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-lg bg-[#141414] border border-[#262626] text-xs text-[#B3B3B3] hover:text-red-400 flex items-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-8 space-y-8">
        {adminError && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {adminError}
          </div>
        )}

        {/* Top Metrics + Form Toggles */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#141414] border border-[#262626] p-5">
            <p className="text-xs text-[#B3B3B3] mb-1">Anonymous Responses</p>
            <p className="text-3xl font-bold text-white">{anonymousList.length}</p>
          </div>
          <div className="rounded-2xl bg-[#141414] border border-[#262626] p-5">
            <p className="text-xs text-[#B3B3B3] mb-1">Avg. Culture Score</p>
            <p className="text-3xl font-bold text-[#5ED84B]">
              {avgCulture}
              <span className="text-sm text-[#737373] font-normal"> / 10</span>
            </p>
          </div>
          <div className="rounded-2xl bg-[#141414] border border-[#262626] p-5">
            <p className="text-xs text-[#B3B3B3] mb-1">Self-Evaluations</p>
            <p className="text-3xl font-bold text-white">{evaluationList.length}</p>
          </div>
          <div className="rounded-2xl bg-[#141414] border border-[#262626] p-5 flex flex-col justify-between gap-2">
            <p className="text-xs text-[#B3B3B3]">Form Availability</p>
            <div className="flex items-center justify-between text-xs">
              <span>Form 1 (Anon)</span>
              <button
                onClick={() => toggleSetting("anonymous_open", !settings.anonymousOpen)}
                className={`px-2.5 py-1 rounded-full font-medium transition ${
                  settings.anonymousOpen
                    ? "bg-[#5ED84B]/20 text-[#5ED84B]"
                    : "bg-red-500/20 text-red-400"
                }`}
              >
                {settings.anonymousOpen ? "Open" : "Closed"}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span>Form 2 (Eval)</span>
              <button
                onClick={() => toggleSetting("evaluation_open", !settings.evaluationOpen)}
                className={`px-2.5 py-1 rounded-full font-medium transition ${
                  settings.evaluationOpen
                    ? "bg-[#5ED84B]/20 text-[#5ED84B]"
                    : "bg-red-500/20 text-red-400"
                }`}
              >
                {settings.evaluationOpen ? "Open" : "Closed"}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs + Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#262626] pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("anonymous")}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
                activeTab === "anonymous"
                  ? "bg-[#5ED84B] text-black font-semibold"
                  : "bg-[#141414] text-[#B3B3B3] border border-[#262626] hover:text-white"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Anonymous Feedback ({anonymousList.length})
            </button>
            <button
              onClick={() => setActiveTab("evaluations")}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
                activeTab === "evaluations"
                  ? "bg-[#5ED84B] text-black font-semibold"
                  : "bg-[#141414] text-[#B3B3B3] border border-[#262626] hover:text-white"
              }`}
            >
              <FileText className="w-4 h-4" />
              Self-Evaluations ({evaluationList.length})
            </button>
            <button
              onClick={() => setActiveTab("passcodes")}
              className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
                activeTab === "passcodes"
                  ? "bg-[#5ED84B] text-black font-semibold"
                  : "bg-[#141414] text-[#B3B3B3] border border-[#262626] hover:text-white"
              }`}
            >
              <KeyRound className="w-4 h-4" />
              Team Passcodes ({passcodeList.length})
            </button>
          </div>

          <button
            onClick={
              activeTab === "anonymous"
                ? exportAnonymousCsv
                : activeTab === "evaluations"
                ? exportEvaluationsCsv
                : exportPasscodesCsv
            }
            className="px-4 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#5ED84B] text-xs font-medium text-white flex items-center gap-2 self-start sm:self-auto transition"
          >
            <Download className="w-4 h-4 text-[#5ED84B]" />
            Export CSV
          </button>
        </div>

        {/* Tab 1: Anonymous List */}
        {activeTab === "anonymous" && (
          <div className="space-y-4">
            {anonymousList.length === 0 ? (
              <div className="rounded-2xl bg-[#141414] border border-[#262626] p-10 text-center text-sm text-[#737373]">
                No anonymous responses yet.
              </div>
            ) : (
              anonymousList.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#141414] border border-[#262626] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#262626] pb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-white">
                        Response #{anonymousList.length - idx}
                      </span>
                      <span className="text-xs text-[#737373]">Date: {item.submitted_date}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          item.culture_score >= 8
                            ? "bg-[#5ED84B]/15 text-[#5ED84B]"
                            : item.culture_score >= 5
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-red-500/15 text-red-400"
                        }`}
                      >
                        Culture Score: {item.culture_score}/10
                      </span>
                      <button
                        onClick={() => handleDelete("anonymous", item.id)}
                        className="text-[#737373] hover:text-red-400 transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <FieldBlock label="What we should keep" value={item.keep_doing} />
                    <FieldBlock label="Current frustrations / blockers" value={item.frustrations} />
                    <FieldBlock label="Process / workflow bottlenecks" value={item.process_bottlenecks} />
                    <FieldBlock label="Communication & collaboration gaps" value={item.collaboration_gaps} />
                    <FieldBlock label="Tools, training & support needed" value={item.tools_and_support} />
                    <FieldBlock label="CEO for a day idea" value={item.ceo_for_a_day} />
                  </div>
                  {item.additional_notes && (
                    <FieldBlock label="Additional notes" value={item.additional_notes} />
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Evaluations List */}
        {activeTab === "evaluations" && (
          <div className="space-y-4">
            {evaluationList.length === 0 ? (
              <div className="rounded-2xl bg-[#141414] border border-[#262626] p-10 text-center text-sm text-[#737373]">
                No self-evaluations submitted yet.
              </div>
            ) : (
              evaluationList.map((item) => {
                const isOpen = expandedEvalId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#141414] border border-[#262626] overflow-hidden"
                  >
                    <div
                      onClick={() => setExpandedEvalId(isOpen ? null : item.id)}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-[#191919] transition"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-base font-bold text-white">{item.employee_name}</h3>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-[#B3B3B3]">
                            {item.role_title}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-[#5ED84B]/15 text-[#5ED84B]">
                            {item.role_track === "lead" ? "Team Lead" : "Specialist / Junior"}
                          </span>
                        </div>
                        <p className="text-xs text-[#737373] mt-1">
                          Submitted {new Date(item.created_at).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-xs text-[#B3B3B3] block">
                            Increment: <strong className="text-white">{item.deserves_increment}</strong>
                          </span>
                          <span className="text-xs font-semibold text-[#5ED84B]">
                            Target: {item.expected_increment}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete("evaluations", item.id);
                          }}
                          className="p-1.5 text-[#737373] hover:text-red-400 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-[#B3B3B3]" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-[#B3B3B3]" />
                        )}
                      </div>
                    </div>

                    {isOpen && (
                      <div className="p-6 border-t border-[#262626] bg-[#101010] space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <FieldBlock label="Top 3 Achievements" value={item.top_achievements} />
                          <FieldBlock label="Core Role / KPI Reflection" value={item.kpi_reflection} />
                          <FieldBlock label="Beyond Job Description" value={item.beyond_jd} />
                          <FieldBlock label="New Skills Mastered" value={item.skills_mastered} />
                          <FieldBlock label="Market Comparison" value={item.market_comparison} />
                          <FieldBlock label="Areas to Improve" value={item.areas_to_improve} />
                          <FieldBlock label="Next Year's Goals" value={item.next_year_goals} />
                          <FieldBlock
                            label={`Increment Justification (${item.expected_increment})`}
                            value={item.increment_justification}
                            highlight
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 3: Team Passcodes Manager */}
        {activeTab === "passcodes" && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[#141414] border border-[#262626] p-6">
              <h2 className="text-base font-semibold text-white mb-1">
                Form 2 Individual Passcodes
              </h2>
              <p className="text-xs text-[#B3B3B3] mb-5">
                Each employee&apos;s personal passcode unlocks Form 2 (/evaluation) and automatically
                locks their name. If this list is empty (and <code className="text-[#5ED84B]">EVAL_PASSCODES</code> is unset), Form 2 falls back to your shared <code className="text-[#5ED84B]">TEAM_PASSCODE</code>.
              </p>

              <form onSubmit={handleCreatePasscode} className="grid sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newEmployeeName}
                  onChange={(e) => setNewEmployeeName(e.target.value)}
                  placeholder="Employee full name (e.g., Sohaib Rafaqat)"
                  className="px-4 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
                <input
                  type="text"
                  value={newCustomCode}
                  onChange={(e) => setNewCustomCode(e.target.value)}
                  placeholder="Custom code (leave blank to auto-generate)"
                  className="px-4 py-2.5 rounded-xl bg-[#0A0A0A] border border-[#262626] text-white placeholder-[#737373] focus:outline-none focus:border-[#5ED84B] text-sm"
                />
                <button
                  type="submit"
                  disabled={savingPasscode}
                  className="py-2.5 px-4 rounded-xl bg-[#5ED84B] hover:bg-[#4CC639] text-black font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
                >
                  {savingPasscode ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Add &amp; Generate
                    </>
                  )}
                </button>
              </form>
            </div>

            {passcodeList.length === 0 ? (
              <div className="rounded-2xl bg-[#141414] border border-[#262626] p-10 text-center text-sm text-[#737373]">
                No individual Form 2 passcodes created yet. Add team members above to generate
                their personal codes.
              </div>
            ) : (
              <div className="rounded-2xl bg-[#141414] border border-[#262626] overflow-hidden">
                <div className="divide-y divide-[#262626]">
                  {passcodeList.map((row) => (
                    <div
                      key={row.id}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#191919] transition"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-white text-sm">
                          {row.employee_name}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            row.submitted
                              ? "bg-[#5ED84B]/15 text-[#5ED84B]"
                              : "bg-white/10 text-[#B3B3B3]"
                          }`}
                        >
                          {row.submitted ? "Submitted" : "Pending"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <code className="px-3 py-1.5 rounded-lg bg-[#0A0A0A] border border-[#262626] text-[#5ED84B] font-mono text-xs tracking-wider">
                          {row.passcode}
                        </code>
                        <button
                          onClick={() => copyPasscode(row.id, row.passcode)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0A0A0A] border border-[#262626] hover:border-[#5ED84B] text-xs text-[#B3B3B3] hover:text-white flex items-center gap-1.5 transition"
                          title="Copy passcode"
                        >
                          {copiedId === row.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#5ED84B]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleRegeneratePasscode(row.id, row.employee_name)}
                          className="p-1.5 rounded-lg bg-[#0A0A0A] border border-[#262626] hover:border-[#5ED84B] text-[#B3B3B3] hover:text-white transition"
                          title="Regenerate passcode"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeletePasscode(row.id, row.employee_name)}
                          className="p-1.5 rounded-lg bg-[#0A0A0A] border border-[#262626] hover:border-red-500/50 text-[#737373] hover:text-red-400 transition"
                          title="Delete passcode"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function FieldBlock({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-xl border ${
        highlight
          ? "bg-[#5ED84B]/5 border-[#5ED84B]/30"
          : "bg-[#0A0A0A] border-[#222222]"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-[#B3B3B3] mb-1.5">
        {label}
      </p>
      <p className="text-sm text-white whitespace-pre-wrap leading-relaxed">{value}</p>
    </div>
  );
}
