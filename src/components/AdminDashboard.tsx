/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, LineChart, Line,
} from "recharts";
import {
  ShieldCheck, LogOut, RefreshCw, Download, Trash2, TrendingUp,
  Users, BookOpen, Brain, AlertTriangle, ChevronUp, ChevronDown,
  Eye, EyeOff, Activity, BarChart2, CheckCircle2, Clock, Filter,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TelemetryRecord {
  id: string;
  timestamp: string;
  topicId: string;
  topicTitle: string;
  preConfidence: number;
  postConfidence: number;
  difficultyRating: number;
  feedbackText: string;
  preferredLearningMode: string;
  quizScore?: number;
  timeSpentSeconds?: number;
}

interface QuizAttemptRecord {
  id: string;
  timestamp: string;
  studentName?: string;
  studentUid?: string;
  topicId: string;
  topicTitle: string;
  attemptScore: number;
  contentUsed?: string[];
  improvement?: number | null;
  attemptNumber?: number;
  timeInSimulator?: number;
  timeInSlides?: number;
  timeInCards?: number;
  interactionCount?: number;
}

interface PerTopicStat {
  topicId: string;
  topicTitle: string;
  submissions: number;
  avgPreConfidence: number;
  avgPostConfidence: number;
  avgDifficulty: number;
  avgGain: number;
  avgQuizScore: number | null;
  avgTimeSpent: number | null;
}

interface AdminStats {
  totalSubmissions: number;
  avgGain: number;
  avgPreConfidence: number;
  avgPostConfidence: number;
  avgDifficulty: number;
  avgQuizScore: number | null;
  avgTimeSpent: number | null;
  perTopic: PerTopicStat[];
  modeCounts: Record<string, number>;
  timeline: { date: string; submissions: number }[];
}

// ─── Colour palette ───────────────────────────────────────────────────────────

const PIE_COLORS = ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe", "#818cf8"];

// ─── Small helper components ──────────────────────────────────────────────────

function KpiCard({
  label, value, sub, icon, accent = false, warning = false,
}: {
  label: string; value: string | number; sub?: string;
  icon: React.ReactNode; accent?: boolean; warning?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-6 border flex flex-col gap-3 transition-all duration-200 ${
        accent
          ? "bg-gradient-to-br from-indigo-600 to-violet-700 border-indigo-500 text-white shadow-lg shadow-indigo-500/20"
          : warning
          ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-[10px] uppercase font-bold tracking-widest ${accent ? "text-indigo-200" : warning ? "text-amber-600" : "text-slate-400"}`}>
          {label}
        </span>
        <span className={`${accent ? "text-indigo-300" : warning ? "text-amber-500" : "text-slate-400"}`}>{icon}</span>
      </div>
      <div className={`text-3xl font-extrabold tracking-tight ${accent ? "text-white" : warning ? "text-amber-800" : "text-slate-900"}`}>
        {value}
      </div>
      {sub && (
        <p className={`text-[11px] font-medium ${accent ? "text-indigo-200" : warning ? "text-amber-600" : "text-slate-500"}`}>{sub}</p>
      )}
    </div>
  );
}

function SectionHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-xs uppercase tracking-widest font-bold text-slate-500">{title}</h2>
      {sub && <p className="text-[11px] text-slate-400 font-medium mt-0.5">{sub}</p>}
    </div>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: (token: string) => void }) {
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/telemetry", {
        headers: { Authorization: `Bearer ${password}` },
      });
      if (res.ok) {
        onLogin(password);
      } else {
        setError("Invalid password. Please try again.");
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center p-6">
      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-violet-600/15 rounded-full blur-3xl" />
      </div>

      <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 w-full max-w-sm shadow-2xl">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-white text-xl font-bold tracking-tight">Admin Console</h1>
            <p className="text-slate-400 text-xs mt-1 font-medium">OS Memory Management · Instructor View</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              id="admin-password"
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              required
              className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3.5 text-white placeholder-slate-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPw((p) => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs font-medium bg-red-950/40 border border-red-800/50 rounded-xl px-3.5 py-2.5">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          <button
            id="admin-login-btn"
            type="submit"
            disabled={loading || !password}
            className={`w-full py-3.5 rounded-xl text-sm font-bold tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
              loading || !password
                ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                : "bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:from-indigo-400 hover:to-violet-500 shadow-lg shadow-indigo-500/25 cursor-pointer"
            }`}
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            {loading ? "Authenticating…" : "Access Dashboard"}
          </button>
        </form>

        <p className="text-center text-slate-600 text-[10px] mt-6 font-medium">
          Student app available at <span className="text-indigo-400">/</span>
        </p>
      </div>
    </div>
  );
}

// ─── Main Admin Dashboard ─────────────────────────────────────────────────────

import { db } from "../firebase";
import { collection, getDocs, deleteDoc, doc, query, orderBy } from "firebase/firestore";

type SortField = "topicTitle" | "submissions" | "avgPreConfidence" | "avgPostConfidence" | "avgDifficulty" | "avgGain" | "avgQuizScore" | "avgTimeSpent";
type SortDir = "asc" | "desc";

export default function AdminDashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [records, setRecords] = useState<TelemetryRecord[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState<"overview" | "topics" | "log" | "attempts">("overview");
  const [sortField, setSortField] = useState<SortField>("submissions");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filterMode, setFilterMode] = useState<string>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Fetch raw telemetry from Firestore
      const q = query(collection(db, "telemetry"), orderBy("timestamp", "asc"));
      const snapshot = await getDocs(q);
      const data: TelemetryRecord[] = [];
      const telemetryAttemptCounts: Record<string, number> = {};
      
      snapshot.forEach(d => {
        const r = { id: d.id, ...d.data() } as TelemetryRecord;
        const identifier = r.studentUid || r.studentName || "unknown";
        const key = `${identifier}_${r.topicId}`;
        telemetryAttemptCounts[key] = (telemetryAttemptCounts[key] || 0) + 1;
        r.attemptNumber = telemetryAttemptCounts[key];
        data.push(r);
      });
      setRecords(data);

      const q2 = query(collection(db, "quiz_attempts"), orderBy("timestamp", "asc"));
      const snap2 = await getDocs(q2);
      const attemptsData: QuizAttemptRecord[] = [];
      snap2.forEach(d => {
        attemptsData.push({ id: d.id, ...d.data() } as QuizAttemptRecord);
      });
      
      const previousScores: Record<string, number> = {};
      const quizAttemptCounts: Record<string, number> = {};
      
      const processedAttempts = attemptsData.map(a => {
        // Fallback to studentName if studentUid is missing (for older data)
        const identifier = a.studentUid || a.studentName || "unknown";
        const key = `${identifier}_${a.topicId}`;
        
        quizAttemptCounts[key] = (quizAttemptCounts[key] || 0) + 1;
        const attemptNumber = quizAttemptCounts[key];
        
        let improvement = null;
        if (previousScores[key] !== undefined) {
          improvement = a.attemptScore - previousScores[key];
        }
        previousScores[key] = a.attemptScore;
        return { ...a, improvement, attemptNumber };
      });
      setQuizAttempts(processedAttempts);

      // 2. Aggregate stats
      if (data.length === 0) {
        setStats(null);
      } else {
        const topicMap: Record<string, { title: string; count: number; totalPre: number; totalPost: number; totalDiff: number; totalQuiz: number; quizCount: number; totalTime: number; timeCount: number }> = {};
        data.forEach((r) => {
          if (!topicMap[r.topicId]) {
            topicMap[r.topicId] = { title: r.topicTitle, count: 0, totalPre: 0, totalPost: 0, totalDiff: 0, totalQuiz: 0, quizCount: 0, totalTime: 0, timeCount: 0 };
          }
          topicMap[r.topicId].count++;
          topicMap[r.topicId].totalPre += r.preConfidence;
          topicMap[r.topicId].totalPost += r.postConfidence;
          topicMap[r.topicId].totalDiff += r.difficultyRating;
          if (r.quizScore !== undefined) {
            topicMap[r.topicId].totalQuiz += r.quizScore;
            topicMap[r.topicId].quizCount++;
          }
          if (r.timeSpentSeconds !== undefined) {
            topicMap[r.topicId].totalTime += r.timeSpentSeconds;
            topicMap[r.topicId].timeCount++;
          }
        });

        const perTopic = Object.entries(topicMap).map(([id, v]) => ({
          topicId: id,
          topicTitle: v.title,
          submissions: v.count,
          avgPreConfidence: Number((v.totalPre / v.count).toFixed(2)),
          avgPostConfidence: Number((v.totalPost / v.count).toFixed(2)),
          avgDifficulty: Number((v.totalDiff / v.count).toFixed(2)),
          avgGain: Number(((v.totalPost - v.totalPre) / v.count).toFixed(2)),
          avgQuizScore: v.quizCount > 0 ? Number((v.totalQuiz / v.quizCount).toFixed(1)) : null,
          avgTimeSpent: v.timeCount > 0 ? Math.round(v.totalTime / v.timeCount) : null,
        }));

        const modeCounts: Record<string, number> = {};
        data.forEach((r) => {
          modeCounts[r.preferredLearningMode] = (modeCounts[r.preferredLearningMode] || 0) + 1;
        });

        const timelineMap: Record<string, number> = {};
        data.forEach((r) => {
          const date = r.timestamp.slice(0, 10);
          timelineMap[date] = (timelineMap[date] || 0) + 1;
        });
        const timeline = Object.entries(timelineMap)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, count]) => ({ date, submissions: count }));

        const totalSubmissions = data.length;
        const avgGain = Number((data.reduce((s, r) => s + (r.postConfidence - r.preConfidence), 0) / data.length).toFixed(2));
        const avgPreConfidence = Number((data.reduce((s, r) => s + r.preConfidence, 0) / data.length).toFixed(2));
        const avgPostConfidence = Number((data.reduce((s, r) => s + r.postConfidence, 0) / data.length).toFixed(2));
        const avgDifficulty = Number((data.reduce((s, r) => s + r.difficultyRating, 0) / data.length).toFixed(2));
        
        const recordsWithQuiz = data.filter(r => r.quizScore !== undefined);
        const avgQuizScore = recordsWithQuiz.length > 0 
          ? Number((recordsWithQuiz.reduce((s, r) => s + r.quizScore!, 0) / recordsWithQuiz.length).toFixed(1))
          : null;
          
        const recordsWithTime = data.filter(r => r.timeSpentSeconds !== undefined);
        const avgTimeSpent = recordsWithTime.length > 0
          ? Math.round(recordsWithTime.reduce((s, r) => s + r.timeSpentSeconds!, 0) / recordsWithTime.length)
          : null;

        setStats({
          totalSubmissions,
          avgGain,
          avgPreConfidence,
          avgPostConfidence,
          avgDifficulty,
          avgQuizScore,
          avgTimeSpent,
          perTopic,
          modeCounts,
          timeline,
        });
      }
      setLastRefreshed(new Date());
    } catch (err: any) {
      console.error(err);
      setError(`Failed to load data from Firebase Firestore. Error: ${err?.message || String(err)}`);
    } finally {
      setLoading(false);
    }
  }, []);

  const exportAttemptsToCSV = () => {
    if (quizAttempts.length === 0) return;
    const headers = [
      "Timestamp", "Student", "Topic", "Score", "Improvement", 
      "Sim Time", "Slide Time", "Card Time", "Total Time Spent (s)", 
      "Clicks", "Clicks (Sim)", "Clicks (Slides)", "Clicks (Cards)",
      "Content Consumed Before Attempt"
    ];
    
    const rows = quizAttempts.map(a => {
      const totalTime = (a.timeInSimulator || 0) + (a.timeInSlides || 0) + (a.timeInCards || 0);
      return [
        new Date(a.timestamp).toISOString(),
        `"${a.studentName || 'Anonymous'}"`,
        `"${a.topicTitle}"`,
        a.attemptScore,
        a.improvement !== null ? a.improvement : "",
        a.timeInSimulator || 0,
        a.timeInSlides || 0,
        a.timeInCards || 0,
        totalTime,
        a.interactionCount || 0,
        a.interactionsInSim || 0,
        a.interactionsInSlides || 0,
        a.interactionsInCards || 0,
        `"${(a.contentUsed || []).join(', ')}"`
      ].join(",");
    });
    
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `quiz_attempts_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportLogToCSV = () => {
    if (filteredRecords.length === 0) return;
    const headers = [
      "Timestamp", "Topic", "Pre-Confidence", "Post-Confidence", "Difficulty", 
      "Gain", "Preferred Mode", "Feedback"
    ];
    
    const rows = filteredRecords.map(r => [
      new Date(r.timestamp).toISOString(),
      `"${r.topicTitle}"`,
      r.preConfidence,
      r.postConfidence,
      r.difficultyRating,
      r.postConfidence - r.preConfidence,
      `"${r.preferredLearningMode}"`,
      `"${r.feedbackText || ''}"`
    ].join(","));
    
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `exit_telemetry_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (token) fetchAll();
  }, [token, fetchAll]);

  const handleLogin = (tok: string) => {
    setToken(tok);
  };

  const handleLogout = () => {
    setToken(null);
    setStats(null);
    setRecords([]);
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    if (!window.confirm("Delete this telemetry record? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, "telemetry", id));
      setRecords((prev) => prev.filter((r) => r.id !== id));
      // Re-fetch stats to stay in sync
      if (token) fetchAll();
    } catch (err) {
      console.error(err);
      alert("Failed to delete record.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = () => {
    const headers = ["id", "timestamp", "studentName", "topicTitle", "preConfidence", "postConfidence", "difficultyRating", "quizScore", "timeSpentSeconds", "preferredLearningMode", "feedbackText"];
    const rows = records.map((r) =>
      [r.id, r.timestamp, `"${r.studentName || 'Anonymous'}"`, `"${r.topicTitle}"`, r.preConfidence, r.postConfidence, r.difficultyRating, r.quizScore ?? "", r.timeSpentSeconds ?? "", r.preferredLearningMode, `"${r.feedbackText.replace(/"/g, '""')}"`].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `os-telemetry-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sortedTopics = stats
    ? [...stats.perTopic].sort((a, b) => {
        const valA = a[sortField] as number | string;
        const valB = b[sortField] as number | string;
        if (typeof valA === "string") {
          return sortDir === "asc" ? valA.localeCompare(valB as string) : (valB as string).localeCompare(valA);
        }
        return sortDir === "asc" ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
      })
    : [];

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
  };

  const SortIcon = ({ field }: { field: SortField }) =>
    sortField === field
      ? sortDir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
      : <ChevronDown className="h-3 w-3 opacity-20" />;

  const filteredRecords = filterMode === "all" ? records : records.filter((r) => r.preferredLearningMode === filterMode);
  const allModes = [...new Set(records.map((r) => r.preferredLearningMode))];

  const modeData = stats
    ? Object.entries(stats.modeCounts).map(([name, value]) => ({ name, value }))
    : [];

  if (!token) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">

      {/* ── Top navigation bar ─────────────────────────────────────────────── */}
      <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="text-white text-sm font-bold tracking-tight">Admin Console</span>
              <span className="text-slate-500 text-xs ml-2 font-medium hidden sm:inline">OS Memory Management</span>
            </div>
          </div>

          {/* Section tabs */}
          <nav className="flex items-center gap-1">
            {(["overview", "topics", "log", "attempts"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setActiveSection(s)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  activeSection === s
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                {s === "overview" ? "Overview" : s === "topics" ? "Per-Topic" : s === "log" ? "Event Log" : "Quiz Attempts"}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {lastRefreshed && (
              <span className="text-slate-600 text-[10px] font-medium hidden md:block">
                Last updated {lastRefreshed.toLocaleTimeString()}
              </span>
            )}
            <button
              id="admin-refresh-btn"
              onClick={() => token && fetchAll(token)}
              disabled={loading}
              className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Refresh data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              id="admin-export-btn"
              onClick={handleExportCSV}
              disabled={records.length === 0}
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              title="Export CSV"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              id="admin-logout-btn"
              onClick={handleLogout}
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-800 hover:bg-red-900 text-slate-400 hover:text-red-300 text-xs font-bold transition-all cursor-pointer"
              title="Log out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <main className="max-w-screen-2xl mx-auto px-6 py-8 space-y-8">

        {error && (
          <div className="flex items-center gap-3 text-red-700 text-sm font-medium bg-red-50 border border-red-200 rounded-2xl px-5 py-4">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            {error}
          </div>
        )}

        {loading && !stats && (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
            <p className="text-slate-500 text-sm font-medium">Loading class data…</p>
          </div>
        )}

        {/* ── OVERVIEW SECTION ────────────────────────────────────────────── */}
        {activeSection === "overview" && stats && (
          <div className="space-y-8 animate-fade-in">

            {/* KPI row */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <KpiCard
                label="Total Submissions"
                value={stats.totalSubmissions}
                sub={`${stats.perTopic.length} topics covered`}
                icon={<Users className="h-4 w-4" />}
                accent
              />
              <KpiCard
                label="Avg Gain"
                value={`+${stats.avgGain}`}
                sub="Post − Pre delta"
                icon={<TrendingUp className="h-4 w-4" />}
              />
              <KpiCard
                label="Avg Post-Conf"
                value={`${stats.avgPostConfidence}`}
                sub="/ 5 max"
                icon={<Brain className="h-4 w-4" />}
              />
              <KpiCard
                label="Avg Time"
                value={stats.avgTimeSpent ? `${Math.floor(stats.avgTimeSpent / 60)}m ${stats.avgTimeSpent % 60}s` : "—"}
                sub="Per completed module"
                icon={<Clock className="h-4 w-4" />}
              />
              <KpiCard
                label="Avg Difficulty"
                value={`${stats.avgDifficulty}`}
                sub="/ 5 complexity"
                icon={<Activity className="h-4 w-4" />}
                warning={stats.avgDifficulty >= 4}
              />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Submissions timeline */}
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <SectionHeader title="Submission Timeline" sub="Daily learner engagement activity" />
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.timeline} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <defs>
                        <linearGradient id="gradTimeline" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                      <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" />
                      <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                      <Area type="monotone" dataKey="submissions" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#gradTimeline)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Learning mode pie */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <SectionHeader title="Learning Mode Split" sub="Preferred engagement format" />
                <div className="h-56 flex items-center">
                  <div className="flex-1 h-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                        <Pie data={modeData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={4} dataKey="value">
                          {modeData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 pl-2">
                    {modeData.map((d, i) => (
                      <div key={i} className="flex items-center gap-2 text-[10px] text-slate-600 font-semibold">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span>{d.name}: {d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Avg gain per topic bar chart */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <SectionHeader title="Avg Confidence Gain Per Topic" sub="Post-learning confidence minus pre-learning baseline" />
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.perTopic.map((t) => ({ name: t.topicTitle.replace(/\s+/g, "\n"), gain: t.avgGain, pre: t.avgPreConfidence, post: t.avgPostConfidence }))}
                    margin={{ top: 5, right: 10, left: -20, bottom: 40 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 8 }} stroke="#94a3b8" interval={0} angle={-35} textAnchor="end" />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                    <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "24px" }} />
                    <Bar dataKey="pre" name="Avg Pre" fill="#e2e8f0" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="post" name="Avg Post" fill="#6366f1" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quick feedback preview */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <SectionHeader title="Recent Qualitative Feedback" sub="Latest student confusion & insights logged" />
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {records.filter((r) => r.feedbackText.trim()).slice(-10).reverse().map((r) => (
                  <div key={r.id} className="flex items-start gap-3 p-3.5 bg-slate-50 border border-slate-100 rounded-xl group">
                    <div className="shrink-0 mt-0.5">
                      <div className="h-6 w-6 rounded-lg bg-indigo-100 flex items-center justify-center">
                        <BookOpen className="h-3 w-3 text-indigo-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-slate-800">{r.topicTitle}</span>
                        <span className="text-[9px] text-slate-400 font-medium">{new Date(r.timestamp).toLocaleDateString()}</span>
                        <span className={`ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                          r.difficultyRating >= 4 ? "bg-red-100 text-red-700" : r.difficultyRating <= 2 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        }`}>Difficulty {r.difficultyRating}/5</span>
                      </div>
                      <p className="text-[11px] text-slate-500 italic leading-relaxed truncate">"{r.feedbackText}"</p>
                    </div>
                  </div>
                ))}
                {records.filter((r) => r.feedbackText.trim()).length === 0 && (
                  <p className="text-xs text-slate-400 text-center py-4">No feedback submitted yet.</p>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ── PER-TOPIC SECTION ────────────────────────────────────────────── */}
        {activeSection === "topics" && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <SectionHeader title="Per-Topic Breakdown" sub="Sorted statistics aggregated from all student submissions" />
                <span className="text-[10px] text-slate-400 font-medium">{sortedTopics.length} topics</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      {(
                        [
                          ["topicTitle", "Topic"],
                          ["submissions", "Submissions"],
                          ["avgPreConfidence", "Avg Pre"],
                          ["avgPostConfidence", "Avg Post"],
                          ["avgGain", "Avg Gain"],
                          ["avgQuizScore", "Avg Quiz"],
                          ["avgTimeSpent", "Avg Time"],
                          ["avgDifficulty", "Avg Difficulty"],
                        ] as [SortField, string][]
                      ).map(([field, label]) => (
                        <th
                          key={field}
                          onClick={() => toggleSort(field)}
                          className="px-5 py-3.5 text-left font-bold text-slate-500 uppercase tracking-wider text-[10px] cursor-pointer hover:text-slate-900 select-none whitespace-nowrap"
                        >
                          <div className="flex items-center gap-1.5">
                            {label}
                            <SortIcon field={field} />
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedTopics.map((t) => (
                      <tr key={t.topicId} className="hover:bg-slate-50/70 transition-colors group">
                        <td className="px-5 py-3.5 font-semibold text-slate-800">{t.topicTitle}</td>
                        <td className="px-5 py-3.5">
                          <span className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-md">{t.submissions}</span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{t.avgPreConfidence} / 5</td>
                        <td className="px-5 py-3.5 text-slate-600">{t.avgPostConfidence} / 5</td>
                        <td className="px-5 py-3.5">
                          <span className={`font-bold px-2 py-0.5 rounded-md ${
                            t.avgGain > 0 ? "bg-emerald-50 text-emerald-700" : t.avgGain < 0 ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-500"
                          }`}>
                            {t.avgGain > 0 ? "+" : ""}{t.avgGain}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {t.avgQuizScore ? `${t.avgQuizScore}%` : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {t.avgTimeSpent ? `${Math.floor(t.avgTimeSpent / 60)}m ${t.avgTimeSpent % 60}s` : "—"}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-20 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${t.avgDifficulty >= 4 ? "bg-red-500" : t.avgDifficulty >= 3 ? "bg-amber-500" : "bg-emerald-500"}`}
                                style={{ width: `${(t.avgDifficulty / 5) * 100}%` }}
                              />
                            </div>
                            <span className="text-slate-600">{t.avgDifficulty}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {sortedTopics.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-5 py-12 text-center text-slate-400 text-sm">No data available yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Difficulty vs Gain scatter bar */}
            {stats && stats.perTopic.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <SectionHeader title="Difficulty vs Confidence Gain" sub="Higher gain on difficult topics signals strong learning design" />
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={stats.perTopic.map((t) => ({ name: t.topicTitle, difficulty: t.avgDifficulty, gain: t.avgGain }))}
                      margin={{ top: 5, right: 10, left: -20, bottom: 40 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 8 }} stroke="#94a3b8" interval={0} angle={-35} textAnchor="end" />
                      <YAxis tick={{ fontSize: 9 }} stroke="#94a3b8" />
                      <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                      <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "24px" }} />
                      <Bar dataKey="difficulty" name="Avg Difficulty" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="gain" name="Avg Gain" fill="#6366f1" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── EVENT LOG SECTION ───────────────────────────────────────────── */}
        {activeSection === "log" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xs uppercase tracking-widest font-bold text-slate-500">Chronological Event Log</h2>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">{filteredRecords.length} records shown</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportLogToCSV}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold transition-colors border border-indigo-200 shadow-sm mr-2"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  className="text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="all">All Learning Modes</option>
                  {allModes.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 sticky top-0">
                    <tr>
                      {["Timestamp", "Student", "Topic", "Attempt", "Pre", "Post", "Gain", "Difficulty", "Quiz", "Time", "Mode", "ML Profile", "Feedback", "Actions"].map((h) => (
                        <th key={h} className="px-4 py-3.5 text-left font-bold text-slate-500 uppercase tracking-wider text-[10px] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...filteredRecords].reverse().map((r) => {
                      const gain = r.postConfidence - r.preConfidence;
                      return (
                        <tr key={r.id} className="hover:bg-slate-50/60 transition-colors group">
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap font-mono text-[10px]">
                            {new Date(r.timestamp).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-medium text-indigo-600 whitespace-nowrap">{r.studentName || "Anonymous"}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">{r.topicTitle}</td>
                          <td className="px-4 py-3 font-bold text-slate-700 whitespace-nowrap">#{r.attemptNumber || 1}</td>
                          <td className="px-4 py-3 text-slate-500">{r.preConfidence}</td>
                          <td className="px-4 py-3 text-slate-500">{r.postConfidence}</td>
                          <td className="px-4 py-3">
                            <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${gain > 0 ? "bg-emerald-50 text-emerald-700" : gain < 0 ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-500"}`}>
                              {gain > 0 ? "+" : ""}{gain}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${r.difficultyRating >= 4 ? "bg-red-50 text-red-700" : r.difficultyRating <= 2 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                              {r.difficultyRating}/5
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                            {r.quizScore !== undefined ? `${r.quizScore}%` : "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                            {r.timeSpentSeconds ? `${Math.floor(r.timeSpentSeconds / 60)}m ${r.timeSpentSeconds % 60}s` : "—"}
                          </td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.preferredLearningMode}</td>
                          <td className="px-4 py-3">
                            {r.learningProfile ? (
                              <div className="flex flex-wrap gap-1 w-32">
                                {Object.entries(r.learningProfile).map(([key, val]) => (
                                  <span key={key} className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[9px] font-bold tracking-wider uppercase border border-blue-100" title={key}>{val}</span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-slate-300 italic text-[10px]">Processing...</span>
                            )}
                          </td>
                          <td className="px-4 py-3 max-w-xs">
                            <p className="text-[11px] text-slate-500 italic truncate" title={r.feedbackText}>
                              {r.feedbackText || "—"}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleDelete(r.id)}
                              disabled={deletingId === r.id}
                              className="h-7 w-7 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-600 flex items-center justify-center transition-all cursor-pointer disabled:opacity-50"
                              title="Delete record"
                            >
                              {deletingId === r.id
                                ? <RefreshCw className="h-3 w-3 animate-spin" />
                                : <Trash2 className="h-3 w-3" />}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredRecords.length === 0 && (
                      <tr>
                        <td colSpan={11} className="px-5 py-12 text-center text-slate-400 text-sm">No records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── QUIZ ATTEMPTS SECTION ───────────────────────────────────────────── */}
        {activeSection === "attempts" && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xs uppercase tracking-widest font-bold text-slate-500">Quiz Attempts Log</h2>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">{quizAttempts.length} attempts recorded</p>
              </div>
              <button
                onClick={exportAttemptsToCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold transition-colors border border-indigo-200 shadow-sm"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-100 sticky top-0">
                    <tr>
                      {["Timestamp", "Student", "Topic", "Attempt", "Score", "Improvement", "Sim Time", "Slide Time", "Card Time", "Clicks", "Content Consumed Before Attempt"].map((h) => (
                        <th key={h} className="px-4 py-3.5 text-left font-bold text-slate-500 uppercase tracking-wider text-[10px] whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...quizAttempts].reverse().map((a) => {
                      return (
                        <tr key={a.id} className="hover:bg-slate-50/60 transition-colors group">
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap font-mono text-[10px]">
                            {new Date(a.timestamp).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-medium text-indigo-600 whitespace-nowrap">{a.studentName || "Anonymous"}</td>
                          <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">{a.topicTitle}</td>
                          <td className="px-4 py-3 font-bold text-slate-700 whitespace-nowrap">#{a.attemptNumber || 1}</td>
                          <td className="px-4 py-3 font-bold text-slate-700 whitespace-nowrap">{a.attemptScore}%</td>
                          <td className="px-4 py-3">
                            {a.improvement === null || a.improvement === undefined ? (
                              <span className="text-slate-400 italic text-[10px]">First Pass</span>
                            ) : (
                              <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${a.improvement > 0 ? "bg-emerald-50 text-emerald-700" : a.improvement < 0 ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-500"}`}>
                                {a.improvement > 0 ? "+" : ""}{a.improvement}%
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-[11px] font-mono">{a.timeInSimulator || 0}s</td>
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-[11px] font-mono">{a.timeInSlides || 0}s</td>
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap text-[11px] font-mono">{a.timeInCards || 0}s</td>
                          <td className="px-4 py-3 text-slate-800 whitespace-nowrap text-[11px] font-bold">{a.interactionCount || 0}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {a.contentUsed && a.contentUsed.length > 0 ? (
                                a.contentUsed.map(c => (
                                  <span key={c} className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-600 uppercase tracking-widest">{c}</span>
                                ))
                              ) : (
                                <span className="text-slate-400 italic text-[10px]">No content used</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {quizAttempts.length === 0 && (
                      <tr>
                        <td colSpan={10} className="px-5 py-12 text-center text-slate-400 text-sm">No quiz attempts found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
