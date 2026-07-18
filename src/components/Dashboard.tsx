/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { Award, CheckCircle, BrainCircuit, Play, History, GraduationCap, BookOpen, Sparkles, ArrowRight, HelpCircle, Upload } from "lucide-react";
import { TelemetryRecord } from "../types";
import { TOPICS } from "../data";

interface DashboardProps {
  telemetry: TelemetryRecord[];
  onExploreTopic: (topicId: string) => void;
  onGenerateProfileContent: (targetTopic: string) => void;
  isGeneratingProfileContent: boolean;
  onPdfUpload: (file: File) => void;
}

export default function Dashboard({ telemetry, onExploreTopic, onGenerateProfileContent, isGeneratingProfileContent, onPdfUpload }: DashboardProps) {
  const [learnerProfile, setLearnerProfile] = React.useState<string | null>(null);
  const [isFetchingProfile, setIsFetchingProfile] = React.useState(false);

  const [chartOrder, setChartOrder] = React.useState<string[]>(() => {
    const saved = localStorage.getItem("dashboard_charts_order");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return ["confidence", "complexity", "formats", "feedback"];
  });

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("text/plain", id);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData("text/plain");
    if (draggedId && draggedId !== targetId) {
      setChartOrder((prev) => {
        const newOrder = [...prev];
        const draggedIndex = newOrder.indexOf(draggedId);
        const targetIndex = newOrder.indexOf(targetId);
        newOrder.splice(draggedIndex, 1);
        newOrder.splice(targetIndex, 0, draggedId);
        localStorage.setItem("dashboard_charts_order", JSON.stringify(newOrder));
        return newOrder;
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  React.useEffect(() => {
    if (telemetry.length > 0) {
      setIsFetchingProfile(true);
      fetch("http://127.0.0.1:8002/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telemetry })
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          setLearnerProfile(data.profile);
        }
      })
      .catch(console.error)
      .finally(() => setIsFetchingProfile(false));
    }
  }, [telemetry]);

  const recordsCount = telemetry.length;

  const totalCompletions = telemetry.length;
  const averagePreConfidence =
    telemetry.length > 0
      ? Number((telemetry.reduce((sum, r) => sum + r.preConfidence, 0) / telemetry.length).toFixed(1))
      : 0;

  const averagePostConfidence =
    telemetry.length > 0
      ? Number((telemetry.reduce((sum, r) => sum + r.postConfidence, 0) / telemetry.length).toFixed(1))
      : 0;

  const averageGain = Number((averagePostConfidence - averagePreConfidence).toFixed(1));

  // 1. Prepare data for Pre & Post Confidence Comparison Chart
  const confidenceData = telemetry.map((r) => ({
    name: r.topicTitle,
    "Pre-Confidence": r.preConfidence,
    "Post-Confidence": r.postConfidence,
  }));

  // 2. Prepare data for Preferred Formats (Pie Chart)
  const formatCounts: Record<string, number> = {};
  telemetry.forEach((r) => {
    formatCounts[r.preferredLearningMode] = (formatCounts[r.preferredLearningMode] || 0) + 1;
  });
  const formatData = Object.entries(formatCounts).map(([key, value]) => ({
    name: key,
    value,
  }));

  const COLORS = ["#0f172a", "#334155", "#475569", "#64748b", "#94a3b8", "#cbd5e1"];

  // 3. Prepare data for Difficulty trends
  const difficultyData = telemetry.map((r) => ({
    name: r.topicTitle,
    Difficulty: r.difficultyRating,
  }));

  // --- ADAPTIVE RECOMMENDATION ENGINE (FEEDBACK-DRIVEN) ---
  const completedTopicIds = new Set<string>(telemetry.map((r) => r.topicId));

  // Find any completed module where student had low post-confidence (<=3) or high difficulty (>=4)
  const struggleTopic = telemetry.find(
    (r) => r.postConfidence <= 3 || r.difficultyRating >= 4
  );

  // Fallback sequential path dependencies
  const dependencies: { id: string; next: string; reason: string }[] = [
    { id: "paging", next: "page_tables", reason: "Since you completed Paging, we recommend Page Tables next to learn how systems manage hierarchical page mapping structures." },
    { id: "page_tables", next: "address_translation", reason: "With Page Tables unlocked, proceed to Address Translation to practice how the CPU's MMU converts virtual addresses." },
    { id: "address_translation", next: "tlb_access", reason: "After mastering translation math, explore TLB Access to see how operating systems cache page lookups for 10x speed." },
    { id: "fragmentation", next: "first_fit", reason: "Having analyzed physical external fragmentation, test Dynamic Memory Allocation strategies (First Fit vs Best Fit vs Worst Fit)." },
    { id: "demand_paging", next: "page_fault_handling", reason: "Since you covered virtual disk-to-memory demand paging, map out the step-by-step CPU trap sequences in Page Fault Handling." },
    { id: "page_fault_handling", next: "lru", reason: "Now that you learned page fault traps, implement virtual frame replacement starting with Least Recently Used (LRU)." },
  ];

  let recommendedTopicId = "";
  let recommendationReason = "";
  let isReviewSuggestion = false;

  if (struggleTopic) {
    // Recommend reviewing the struggle topic
    recommendedTopicId = struggleTopic.topicId;
    recommendationReason = `Reviewing "${struggleTopic.topicTitle}" with the AI Tutor is recommended. You reported higher complexity (${struggleTopic.difficultyRating}/5) or lower post-confidence (${struggleTopic.postConfidence}/5) on this concept. Practice the visual interactive simulation again to solidify page mapping concepts!`;
    isReviewSuggestion = true;
  } else {
    // Normal logical flow
    const latestCompleted = telemetry[telemetry.length - 1];
    const matchedDep = latestCompleted ? dependencies.find((d) => d.id === latestCompleted.topicId) : null;

    if (matchedDep && !completedTopicIds.has(matchedDep.next)) {
      recommendedTopicId = matchedDep.next;
      recommendationReason = matchedDep.reason;
    } else {
      // Find first uncompleted in primary curriculum order
      const sequence = [
        "paging",
        "page_tables",
        "address_translation",
        "tlb_access",
        "fragmentation",
        "first_fit",
        "best_fit",
        "worst_fit",
        "demand_paging",
        "page_fault_handling",
        "fifo",
        "lru",
        "optimal_replacement",
        "thrashing"
      ];
      const nextUncompleted = sequence.find((id) => !completedTopicIds.has(id));
      if (nextUncompleted) {
        recommendedTopicId = nextUncompleted;
        recommendationReason = "This is the next logical syllabus milestone in your adaptive operating systems curriculum path.";
      } else {
        recommendedTopicId = "paging"; // general default fallback
        recommendationReason = "You have completed your memory curriculum blocks! Ask the AI Tutor for advanced customized OS virtualization drill exercises.";
      }
    }
  }

  const recTopic = TOPICS[recommendedTopicId] || TOPICS["paging"];

  const renderChart = (id: string) => {
    switch (id) {
      case "confidence":
        return (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 h-full pointer-events-auto">
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500">Confidence Shift Comparison</h3>
                <p className="text-[10px] text-slate-400 font-medium">Assess before-and-after confidence indexes across modules</p>
              </div>
              <div className="h-64 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={confidenceData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <YAxis domain={[1, 5]} tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                    <Legend wrapperStyle={{ fontSize: "10px" }} />
                    <Bar dataKey="Pre-Confidence" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Post-Confidence" fill="#0f172a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
        );
      case "complexity":
        return (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 h-full pointer-events-auto">
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500">Complexity Curve Tracker</h3>
                <p className="text-[10px] text-slate-400 font-medium">Difficulty profile trends for active classrooms</p>
              </div>
              <div className="h-64 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={difficultyData} margin={{ top: 5, right: 10, left: -25, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorDifficulty" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <YAxis domain={[1, 5]} tick={{ fontSize: 9 }} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                    <Area type="monotone" dataKey="Difficulty" stroke="#0f172a" strokeWidth={2} fillOpacity={1} fill="url(#colorDifficulty)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
        );
      case "formats":
        return (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 h-full pointer-events-auto">
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500">Methodology Formats Distribution</h3>
                <p className="text-[10px] text-slate-400 font-medium">Percentage of most effective learning materials utilized</p>
              </div>
              <div className="h-64 grid grid-cols-5 items-center">
                <div className="col-span-3 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px", border: "1px solid #e2e8f0" }} />
                      <Pie
                        data={formatData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {formatData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="col-span-2 space-y-2">
                  {formatData.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[10px] text-slate-600 font-semibold leading-relaxed">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="truncate">{entry.name}: {entry.value} Survs</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
        );
      case "feedback":
        return (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between h-full pointer-events-auto">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500">Qualitative feedback logs</h3>
                  <p className="text-[10px] text-slate-400 font-medium">Logged points of confusion for adaptive lesson tweaking</p>
                </div>
                <div className="space-y-2.5 max-h-[190px] overflow-y-auto">
                  {telemetry
                    .filter((r) => r.feedbackText.trim() !== "")
                    .map((r, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1 hover:bg-slate-100/50 transition-all group shrink-0"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-slate-800">{r.topicTitle}</span>
                          <button
                            onClick={() => onExploreTopic(r.topicId)}
                            className="text-[9px] text-indigo-650 hover:underline flex items-center gap-1 font-bold cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <span>Study</span>
                            <Play className="h-2.5 w-2.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal italic">
                          " {r.feedbackText} "
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/50 p-8 h-screen">
      {/* Title Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Student Portfolio & Analytics</h2>
          <p className="text-xs text-slate-500 font-medium">Monitoring adaptive performance index metrics and learning gaps</p>
        </div>
      </div>

      {learnerProfile && (
        <div className="mb-8 p-6 bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl shadow-sm">
          <div className="flex items-center space-x-3 mb-3">
            <Sparkles className="w-6 h-6 text-indigo-500" />
            <h3 className="text-lg font-bold text-indigo-900">AI Learner Profile</h3>
          </div>
          <p className="text-sm text-indigo-800 leading-relaxed whitespace-pre-wrap">{learnerProfile}</p>
        </div>
      )}

      {telemetry.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center max-w-xl mx-auto my-12 space-y-6">
          <GraduationCap className="h-12 w-12 text-slate-350 mx-auto" />
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-905">No Active Student Record</h3>
            <p className="text-xs text-slate-500 px-6">
              You haven't completed any syllabus classrooms or feedback telemetry surveys yet. Jump into the **Virtual Classrooms** module tab and evaluation wizard to start charting your metrics!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
            <button
              onClick={() => onGenerateProfileContent("Virtual Memory")}
              disabled={isGeneratingProfileContent}
              className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-medium py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <BrainCircuit className="w-4 h-4" />
              <span>
                {isGeneratingProfileContent ? "Generating..." : "Generate AI Session"}
              </span>
            </button>
            <label
              className={`bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-medium py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer ${
                isGeneratingProfileContent ? "opacity-50 pointer-events-none" : ""
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Upload PDF</span>
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                disabled={isGeneratingProfileContent}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onPdfUpload(file);
                    e.target.value = "";
                  }
                }}
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Key Stats Bento rows */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Classrooms completed</span>
              <div className="text-3xl font-extrabold text-slate-900 mt-2">{totalCompletions}</div>
              <div className="text-[10px] text-emerald-650 font-bold mt-1.5 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5" />
                <span>15 Modules Available</span>
              </div>
            </div>

            <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Mean Pre-Confidence</span>
              <div className="text-3xl font-extrabold text-slate-900 mt-2">{averagePreConfidence} / 5</div>
              <p className="text-[10px] text-slate-500 mt-1.5 font-medium">Syllabus entry evaluation</p>
            </div>

            <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Mean Post-Confidence</span>
              <div className="text-3xl font-extrabold text-slate-900 mt-2">{averagePostConfidence} / 5</div>
              <p className="text-[10px] text-slate-500 mt-1.5 font-medium">Post-simulation exit evaluation</p>
            </div>

            <div className="bg-white border border-slate-205 rounded-2xl p-6 shadow-xs bg-emerald-900/5 border-emerald-100">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Net Learning Gain</span>
              <div className="text-3xl font-extrabold text-emerald-800 mt-2">+{averageGain} Grade</div>
              <div className="text-[10px] text-emerald-700 font-bold mt-1.5 flex items-center gap-1">
                <BrainCircuit className="h-3.5 w-3.5" />
                <span>Demonstrates positive utility shift</span>
              </div>
            </div>
          </div>

          {/* Personalized Intelligent Recommender Panel */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6.5 shadow-md shadow-indigo-950/10 border border-slate-800 relative overflow-hidden">
            <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-indigo-505/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-3 max-w-2xl">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] tracking-widest uppercase font-extrabold text-indigo-300">
                    {isReviewSuggestion ? "Adaptive Feedback Review Loop" : "AI Suggested Next Milestone"}
                  </span>
                </div>
                
                <h3 className="text-base font-black text-white leading-tight">
                  {isReviewSuggestion ? `Recommendation: Reinforce "${recTopic.title}" Foundations` : `Suggested Next Module: OS-${recTopic.id.toUpperCase()} • ${recTopic.title}`}
                </h3>
                
                <p className="text-slate-300 text-xs leading-relaxed">
                  {recommendationReason}
                </p>
                
                {telemetry.length > 0 && (
                  <div className="text-[10px] text-indigo-200 bg-indigo-950/30 px-3.5 py-2 rounded-xl flex items-center justify-between border border-indigo-900/40 font-medium">
                    <span>Active Feedback Metric: {isReviewSuggestion ? `Post-learning rating of ${struggleTopic.postConfidence}/5` : `Based on your recent curriculum progress (${telemetry.length} completed)`}</span>
                    <span className="text-indigo-400 font-bold shrink-0 pl-4">Feedback Analyzed & Applied ✓</span>
                  </div>
                )}
              </div>

              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => onExploreTopic(recommendedTopicId)}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-xl transition-all shadow-sm shadow-indigo-200 flex items-center justify-center space-x-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Resume with {recTopic.title}</span>
                </button>
                <button
                  onClick={() => onGenerateProfileContent(recTopic.title)}
                  disabled={isGeneratingProfileContent}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-medium py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <BrainCircuit className="w-4 h-4" />
                  <span>
                    {isGeneratingProfileContent ? "Generating Swarm Session..." : "Generate AI Session"}
                  </span>
                </button>
                <label
                  className={`flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-medium py-3 px-6 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer ${
                    isGeneratingProfileContent ? "opacity-50 pointer-events-none" : ""
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload PDF</span>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    disabled={isGeneratingProfileContent}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        onPdfUpload(file);
                        e.target.value = ""; // Reset so same file can be re-uploaded
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>



          {/* Charts grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {chartOrder.map((id) => (
              <div
                key={id}
                draggable
                onDragStart={(e) => handleDragStart(e, id)}
                onDrop={(e) => handleDrop(e, id)}
                onDragOver={handleDragOver}
                className="cursor-move transform transition-transform duration-200 active:scale-[0.98] active:z-10 relative"
              >
                {renderChart(id)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
