/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import PreLearningGate from "./components/PreLearningGate";
import PostLearningWizard from "./components/PostLearningWizard";
import Interactives from "./components/Interactives";
import AITutor from "./components/AITutor";
import AdminDashboard from "./components/AdminDashboard";
import LogoutModal from "./components/LogoutModal";
import { StudentLogin } from "./components/StudentLogin";
import { TOPICS } from "./data";
import { TopicId, TelemetryRecord, TopicInfo, Flashcard, Slide, QuizQuestion } from "./types";
import { db } from "./firebase";
import { collection, getDocs, addDoc, query, where } from "firebase/firestore";
import {
  BookOpen,
  Award,
  Book,
  HelpCircle,
  FolderDot,
  FileText,
  MousePointerClick,
  Sparkles,
  Trophy,
  History,
  CheckCircle,
  Layers,
} from "lucide-react";

export default function App() {
  if (window.location.pathname.startsWith("/admin")) {
    return <AdminDashboard />;
  }

  const [studentName, setStudentName] = useState<string>(() => {
    return localStorage.getItem("studentName") || "";
  });
  const [studentUid, setStudentUid] = useState<string>(() => {
    return localStorage.getItem("studentUid") || "";
  });

  const [activeTab, setActiveTab] = useState<"dashboard" | "learn" | "tutor">("dashboard");
  const [telemetry, setTelemetry] = useState<TelemetryRecord[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId>("paging");
  const activeTopic = TOPICS[selectedTopicId];
  
  // Client-side tracking of unlocked/completed states
  const [preConfidenceMap, setPreConfidenceMap] = useState<Record<string, number>>({});
  const [isPostWizardOpen, setIsPostWizardOpen] = useState<boolean>(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState<boolean>(false);
  const [activeLearnModuleTab, setActiveLearnModuleTab] = useState<"slides" | "sim" | "quiz" | "cards" | "mindmap">("sim");

  // New tracking state
  const [timeSpentMap, setTimeSpentMap] = useState<Record<string, number>>({});
  const [bestQuizScores, setBestQuizScores] = useState<Record<string, number>>({});
  const [contentUsedMap, setContentUsedMap] = useState<Record<string, Set<string>>>({});
  const [granularTimeMap, setGranularTimeMap] = useState<Record<string, Record<string, number>>>({});
  const [interactionCountMap, setInteractionCountMap] = useState<Record<string, Record<string, number>>>({});

  // Quiz-specific client-state
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);
  const [selectedAnswerIdx, setSelectedAnswerIdx] = useState<number | null>(null);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);

  const currentQuizQuestion = activeTopic?.quiz?.[activeQuestionIdx];
  const shuffledQuizOptions = useMemo(() => {
    if (!currentQuizQuestion) return [];
    const optionsWithIndex = currentQuizQuestion.options.map((opt, i) => ({ opt, originalIndex: i }));
    for (let i = optionsWithIndex.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [optionsWithIndex[i], optionsWithIndex[j]] = [optionsWithIndex[j], optionsWithIndex[i]];
    }
    return optionsWithIndex;
  }, [currentQuizQuestion]);
  const [score, setScore] = useState<number>(0);

  // Flashcards state
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  // Slide deck step active state
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);

  // Track which content tabs the student visits
  useEffect(() => {
    if (activeTab === "learn" && activeLearnModuleTab !== "quiz") {
      setContentUsedMap(prev => {
        const currentSet = prev[selectedTopicId] || new Set<string>();
        if (!currentSet.has(activeLearnModuleTab)) {
          const nextSet = new Set(currentSet);
          nextSet.add(activeLearnModuleTab);
          return { ...prev, [selectedTopicId]: nextSet };
        }
        return prev;
      });
    }
  }, [activeTab, activeLearnModuleTab, selectedTopicId]);

  // Load telemetry logs from backend
  const fetchTelemetryLogs = async () => {
    if (!studentUid) return; // Don't fetch if not logged in
    try {
      const q = query(collection(db, "telemetry"), where("studentUid", "==", studentUid));
      const querySnapshot = await getDocs(q);
      const myData: TelemetryRecord[] = [];
      querySnapshot.forEach((doc) => {
        myData.push({ id: doc.id, ...doc.data() } as TelemetryRecord);
      });
      
      setTelemetry(myData);
      
      // Parse logs to unlock previously evaluated topics
      const existingPreConf: Record<string, number> = {};
      myData.forEach((r: TelemetryRecord) => {
        existingPreConf[r.topicId] = r.preConfidence;
      });
      setPreConfidenceMap((prev) => ({ ...prev, ...existingPreConf }));
    } catch (err) {
      console.error("Failed to sync student telemetry from Firestore:", err);
    }
  };

  useEffect(() => {
    fetchTelemetryLogs();
  }, [studentUid]);

  // Compute currently unlocked & fully completed topics sets
  const unlockedTopics = new Set<string>(Object.keys(preConfidenceMap));
  const completedTopics = new Set<TopicId>(telemetry.map((r) => r.topicId));

  // Timer effect for tracking time spent
  useEffect(() => {
    if (activeTab !== "learn" || !unlockedTopics.has(selectedTopicId)) return;

    const interval = setInterval(() => {
      setTimeSpentMap((prev) => ({
        ...prev,
        [selectedTopicId]: (prev[selectedTopicId] || 0) + 1,
      }));
      setGranularTimeMap((prev) => {
        const topicTimes = prev[selectedTopicId] || {};
        return {
          ...prev,
          [selectedTopicId]: {
            ...topicTimes,
            [activeLearnModuleTab]: (topicTimes[activeLearnModuleTab] || 0) + 1,
          }
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTab, selectedTopicId, unlockedTopics, activeLearnModuleTab]);

  // activeTopic moved up
  const handleUnlockTopic = (preConf: number) => {
    setPreConfidenceMap((prev) => ({
      ...prev,
      [selectedTopicId]: preConf,
    }));
    // Default to the visual interactive simulator on unlock
    setActiveLearnModuleTab("sim");
  };

  const handlePostWizardSubmit = async (
    postConfidence: number,
    difficulty: number,
    preferredFormat: string,
    confusionText: string
  ) => {
    try {
      if (!activeTopic) return;

      const interaction_count = Object.values(interactionCountMap[selectedTopicId] || {}).reduce((a, b) => a + b, 0);
      const time_visual_content = granularTimeMap[selectedTopicId]?.sim || 0;
      const time_text_content = (granularTimeMap[selectedTopicId]?.slides || 0) + (granularTimeMap[selectedTopicId]?.cards || 0);
      const visual_text_ratio = time_text_content > 0 ? time_visual_content / time_text_content : time_visual_content;
      const theory_practice_ratio = time_visual_content > 0 ? time_text_content / time_visual_content : time_text_content;
      const timeSpent = timeSpentMap[selectedTopicId] || 0;
      const reflection_time_avg = timeSpent / (interaction_count || 1);
      
      let predictedProfile = null;
      try {
        const predRes = await fetch('/api/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            interaction_count,
            reflection_time_avg,
            time_visual_content,
            time_text_content,
            quiz_score_visual: bestQuizScores[selectedTopicId] || 0,
            quiz_score_text: bestQuizScores[selectedTopicId] || 0,
            content_revisit_rate: 1.2, // Approx
            avg_session_length: timeSpent,
            navigation_jump_count: 5, // Approx
            visual_text_ratio,
            theory_practice_ratio
          })
        });
        const predData = await predRes.json();
        if (predData.status === 'success') {
            predictedProfile = predData.learning_profile;
        }
      } catch (e) {
        console.warn("ML Prediction failed (might be running locally without Vercel API):", e);
      }

      const newRecord: any = {
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toISOString(),
        topicId: selectedTopicId,
        topicTitle: activeTopic.title,
        preConfidence: preConfidenceMap[selectedTopicId] || 3,
        postConfidence,
        difficultyRating: difficulty,
        feedbackText: confusionText,
        preferredLearningMode: preferredFormat,
        interactionCount: interaction_count,
        interactionsInSim: interactionCountMap[selectedTopicId]?.sim || 0,
        interactionsInSlides: interactionCountMap[selectedTopicId]?.slides || 0,
        interactionsInCards: interactionCountMap[selectedTopicId]?.cards || 0,
        timeInSimulator: granularTimeMap[selectedTopicId]?.sim || 0,
        timeInSlides: granularTimeMap[selectedTopicId]?.slides || 0,
        timeInCards: granularTimeMap[selectedTopicId]?.cards || 0,
        studentName: studentName || "Anonymous",
        studentUid: studentUid || "anonymous",
        learningProfile: predictedProfile,
      };

      if (bestQuizScores[selectedTopicId] !== undefined) {
        newRecord.quizScore = bestQuizScores[selectedTopicId];
      }
      if (timeSpentMap[selectedTopicId] !== undefined) {
        newRecord.timeSpentSeconds = timeSpentMap[selectedTopicId];
      }

      await addDoc(collection(db, "telemetry"), newRecord);
      
      // Refresh telemetry stats state
      await fetchTelemetryLogs();
      setIsPostWizardOpen(false);
      // Direct back to dashboard to observe learning gains!
      setActiveTab("dashboard");
    } catch (err) {
      console.error("Error submitting exit evaluation to Firestore:", err);
    }
  };

  const handleResetAllData = () => {
    setIsLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem("studentName");
    localStorage.removeItem("studentUid");
    setStudentName("");
    setStudentUid("");
    setTelemetry([]);
    setPreConfidenceMap({});
    setActiveTab("dashboard");
    setIsLogoutModalOpen(false);
  };

  // Switch to correct tab and module if student clicks a feedback row in Portfolio logs
  const handleExploreLogTopic = (topicId: string) => {
    setSelectedTopicId(topicId as TopicId);
    setActiveTab("learn");
    // Ensure it is unlocked session-wise if we have telemetry
    const matchedRecord = telemetry.find((r) => r.topicId === topicId);
    if (matchedRecord) {
      setPreConfidenceMap((prev) => ({ ...prev, [topicId]: matchedRecord.preConfidence }));
    }
  };

  // Reset module quiz variables whenever switching module tabs or active topics
  useEffect(() => {
    setSelectedAnswerIdx(null);
    setIsQuizSubmitted(false);
    setActiveQuestionIdx(0);
    setScore(0);
    setFlippedCards({});
    setActiveSlideIdx(0);
  }, [selectedTopicId, activeLearnModuleTab]);

  if (!studentName || !studentUid) {
    return (
      <StudentLogin
        onLogin={(name, uid) => {
          setStudentName(name);
          setStudentUid(uid || "anonymous_uid");
          localStorage.setItem("studentName", name);
          localStorage.setItem("studentUid", uid || "anonymous_uid");
        }}
      />
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans text-slate-800">
      
      {/* Master Sidebar navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        completedTopics={completedTopics}
        allTopicsCount={Object.keys(TOPICS).length}
        onResetData={handleResetAllData}
        studentName={studentName}
      />

      {/* Main viewport area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-white relative">
        
        <LogoutModal 
          isOpen={isLogoutModalOpen} 
          onConfirm={confirmLogout} 
          onCancel={() => setIsLogoutModalOpen(false)} 
        />

        {activeTab === "dashboard" && (
          <Dashboard telemetry={telemetry} onExploreTopic={handleExploreLogTopic} />
        )}

        {activeTab === "learn" && (
          <div 
            className="flex-1 flex overflow-hidden"
            onClickCapture={() => {
              if (unlockedTopics.has(selectedTopicId)) {
                setInteractionCountMap(prev => {
                  const topicClicks = prev[selectedTopicId] || {};
                  return {
                    ...prev,
                    [selectedTopicId]: {
                      ...topicClicks,
                      [activeLearnModuleTab]: (topicClicks[activeLearnModuleTab] || 0) + 1
                    }
                  };
                });
              }
            }}
          >
            
            {/* Left Classrooms selector list */}
            <div className="w-80 border-r border-slate-200 bg-slate-50/50 flex flex-col h-full overflow-y-auto shrink-0 select-none">
              <div className="p-5 border-b border-slate-150 bg-white">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Course Schedule</span>
                <h3 className="font-bold text-slate-900 text-sm mt-0.5">15 Syllabus Classrooms</h3>
              </div>
              <div className="p-3.5 space-y-2 flex-1">
                {Object.values(TOPICS).map((topic) => {
                  const isUnlocked = unlockedTopics.has(topic.id);
                  const isDone = completedTopics.has(topic.id);
                  const isSelected = selectedTopicId === topic.id;

                  return (
                    <button
                      key={topic.id}
                      onClick={() => setSelectedTopicId(topic.id)}
                      className={`w-full p-4 rounded-xl text-left border transition-all duration-150 ${
                        isSelected
                          ? "bg-slate-900 text-white border-slate-900 shadow-sm shadow-slate-900/10 font-medium"
                          : "bg-white hover:bg-slate-100/80 border-slate-200 text-slate-700"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold leading-normal truncate block mb-1">
                          {topic.title}
                        </span>
                        {isDone ? (
                          <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md ${
                            isSelected ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          }`}>
                            Done
                          </span>
                        ) : isUnlocked ? (
                          <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md ${
                            isSelected ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-500"
                          }`}>
                            Active
                          </span>
                        ) : (
                          <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md ${
                            isSelected ? "bg-slate-800 text-slate-300" : "bg-indigo-50 text-indigo-700 border border-indigo-150"
                          }`}>
                            Not Started
                          </span>
                        )}
                      </div>
                      <p className={`text-[10px] truncate leading-relaxed ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                        {topic.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Active Classroom Viewer */}
            <div className="flex-1 overflow-y-auto bg-white p-8 h-full">
              
              {!unlockedTopics.has(selectedTopicId) ? (
                <PreLearningGate topic={activeTopic} onUnlock={handleUnlockTopic} />
              ) : (
                <div className="space-y-6">
                  
                  {/* Topic branding header */}
                  <div className="flex items-start justify-between border-b border-slate-150 pb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900 text-white leading-none">
                          {activeTopic.category}
                        </span>
                      </div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                        Classroom: {activeTopic.title}
                      </h2>
                      <p className="text-xs text-slate-505 leading-relaxed mt-2.5 max-w-2xl">
                        {activeTopic.longDesc}
                      </p>
                    </div>

                    <button
                      onClick={() => setIsPostWizardOpen(true)}
                      className="px-5 py-3 bg-slate-900 hover:bg-slate-950 text-white rounded-xl text-xs font-bold tracking-tight shadow flex items-center gap-2 cursor-pointer transition-all duration-150 shrink-0"
                    >
                      <Award className="h-4.5 w-4.5" />
                      <span>Log Exit Assessment</span>
                    </button>
                  </div>

                  {/* Resource materials tab selector */}
                  <div className="flex border-b border-slate-150 gap-6">
                    {[
                      { key: "sim", name: "Visual Simulator" },
                      { key: "slides", name: "Syllabus Slides" },
                      { key: "cards", name: "Briefing Cards" },
                      { key: "quiz", name: "Practice Tests" },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveLearnModuleTab(tab.key as any)}
                        className={`pb-3 text-xs font-bold tracking-tight transition-all relative cursor-pointer ${
                          activeLearnModuleTab === tab.key
                            ? "text-slate-900 font-extrabold"
                            : "text-slate-450 hover:text-slate-900"
                        }`}
                      >
                        <span>{tab.name}</span>
                        {activeLearnModuleTab === tab.key && (
                          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900" />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Tab contents */}
                  <div className="py-2.5">
                    
                    {activeLearnModuleTab === "sim" && (
                      <Interactives topicId={activeTopic.id} />
                    )}

                    {activeLearnModuleTab === "slides" && (
                      <div className="max-w-2xl mx-auto bg-slate-900 text-white rounded-2xl border border-slate-800 p-8 shadow-lg min-h-[350px] flex flex-col justify-between">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                            <span className="text-[10px] tracking-wider uppercase font-bold text-indigo-400">
                              Syllabus briefing outline • Lecture {activeSlideIdx + 1} of {activeTopic.slides.length}
                            </span>
                            <span className="text-xs font-mono text-slate-500">
                              Module ID: OS-{selectedTopicId.toUpperCase()}
                            </span>
                          </div>

                          <div className="space-y-6 pt-2 select-text">
                            <h3 className="text-lg font-bold tracking-tight text-white">
                              {activeTopic.slides[activeSlideIdx].title}
                            </h3>
                            <ul className="space-y-3.5 pl-5 list-disc text-xs text-slate-300 leading-relaxed font-medium">
                              {activeTopic.slides[activeSlideIdx].points.map((pt, index) => (
                                <li key={index}>{pt}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Slide controller buttons */}
                        <div className="border-t border-slate-850 pt-5 flex items-center justify-between mt-8">
                          <button
                            onClick={() => setActiveSlideIdx((p) => Math.max(0, p - 1))}
                            disabled={activeSlideIdx === 0}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                              activeSlideIdx > 0
                                ? "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
                                : "opacity-30 cursor-not-allowed border-slate-800 text-slate-600"
                            }`}
                          >
                            Previous Slide
                          </button>
                          <button
                            onClick={() =>
                              setActiveSlideIdx((p) => Math.min(activeTopic.slides.length - 1, p + 1))
                            }
                            disabled={activeSlideIdx === activeTopic.slides.length - 1}
                            className={`px-4 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                              activeSlideIdx < activeTopic.slides.length - 1
                                ? "bg-slate-100 border-white text-slate-900 hover:bg-white"
                                : "opacity-30 cursor-not-allowed border-slate-800 text-slate-600"
                            }`}
                          >
                            Next Slide
                          </button>
                        </div>
                      </div>
                    )}

                    {activeLearnModuleTab === "cards" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                        {activeTopic.flashcards.map((card) => {
                          const isFlipped = !!flippedCards[card.id];
                          return (
                            <button
                              key={card.id}
                              onClick={() =>
                                setFlippedCards((p) => ({ ...p, [card.id]: !isFlipped }))
                              }
                              className={`w-full min-h-[180px] p-6 rounded-2xl border text-center flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                                isFlipped
                                  ? "bg-slate-900 border-slate-900 text-white scale-101 shadow-sm"
                                  : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                              }`}
                            >
                              <span className={`text-[9px] uppercase font-bold tracking-widest block border-b pb-2 mb-2 ${
                                isFlipped ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-400"
                              }`}>
                                {isFlipped ? "Evaluation answer" : "Theoretical Prompt Card"}
                              </span>

                              <div className="my-auto">
                                <p className="text-xs font-bold leading-normal select-text">
                                  {isFlipped ? card.back : card.front}
                                </p>
                              </div>

                              <span className={`text-[10px] font-bold uppercase tracking-wider block mt-4 ${
                                isFlipped ? "text-indigo-400" : "text-slate-400"
                              }`}>
                                Click to Flip Card
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {activeLearnModuleTab === "quiz" && (
                      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 shadow-xs space-y-6">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                          <span className="text-[10px] tracking-wider uppercase font-bold text-slate-400">
                            Assessment quiz • Question {activeQuestionIdx + 1} of {activeTopic.quiz.length}
                          </span>
                        </div>

                        {/* Active Question render */}
                        {(() => {
                          const q: QuizQuestion = activeTopic.quiz[activeQuestionIdx];
                          return (
                            <div className="space-y-4">
                              <h3 className="font-bold text-slate-900 text-xs leading-normal select-text">
                                {q.question}
                              </h3>

                              <div className="space-y-2">
                                {shuffledQuizOptions.map((item, displayIdx) => {
                                  const { opt, originalIndex } = item;
                                  const isSelected = selectedAnswerIdx === originalIndex;
                                  const isCorrect = originalIndex === q.answerIndex;

                                  let buttonStyle = "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200";
                                  if (isSelected && !isQuizSubmitted) {
                                    buttonStyle = "bg-slate-900 text-white border-slate-900 font-bold";
                                  } else if (isQuizSubmitted) {
                                    if (isCorrect) {
                                      buttonStyle = "bg-emerald-600 text-white border-emerald-600 font-bold";
                                    } else if (isSelected) {
                                      buttonStyle = "bg-red-500 text-white border-red-500 font-bold";
                                    } else {
                                      buttonStyle = "bg-slate-50 text-slate-400 border-slate-200";
                                    }
                                  }

                                  return (
                                    <button
                                      key={originalIndex}
                                      onClick={() => !isQuizSubmitted && setSelectedAnswerIdx(originalIndex)}
                                      disabled={isQuizSubmitted}
                                      className={`w-full py-3.5 px-4 rounded-xl border text-left text-xs transition-all flex justify-between items-center ${
                                        isQuizSubmitted ? "cursor-not-allowed" : "cursor-pointer"
                                      } ${buttonStyle}`}
                                    >
                                      <span>{opt}</span>
                                      {isQuizSubmitted && isCorrect && (
                                        <span className="text-[9px] uppercase font-bold tracking-widest text-white shrink-0 pl-2">
                                          CORRECT
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Question execution logs */}
                              {isQuizSubmitted && (
                                <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5 animate-fade-in select-text">
                                  <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                                    Explanation Analysis
                                  </h4>
                                  <p className="text-xs text-slate-600 leading-normal italic">
                                    "{q.explanation}"
                                  </p>
                                </div>
                              )}

                              {/* Quiz controls */}
                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                {!isQuizSubmitted ? (
                                  <button
                                    onClick={() => {
                                      if (selectedAnswerIdx !== null) {
                                        setIsQuizSubmitted(true);
                                        if (selectedAnswerIdx === q.answerIndex) {
                                          setScore((p) => p + 1);
                                        }
                                      }
                                    }}
                                    disabled={selectedAnswerIdx === null}
                                    className={`py-2 px-5 rounded-lg text-xs font-bold transition-all ${
                                      selectedAnswerIdx !== null
                                        ? "bg-slate-900 border-slate-900 text-white cursor-pointer shadow-xs"
                                        : "bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed"
                                    }`}
                                  >
                                    Submit Answer
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      if (activeQuestionIdx < activeTopic.quiz.length - 1) {
                                        setActiveQuestionIdx((p) => p + 1);
                                        setSelectedAnswerIdx(null);
                                        setIsQuizSubmitted(false);
                                      } else {
                                        const finalScore = score + (selectedAnswerIdx === q.answerIndex && !isQuizSubmitted ? 1 : 0);
                                        const total = activeTopic.quiz.length;
                                        const percentage = Math.round((finalScore / total) * 100);
                                        setBestQuizScores((p) => ({
                                          ...p,
                                          [selectedTopicId]: Math.max(p[selectedTopicId] || 0, percentage)
                                        }));

                                        // Fire background telemetry for this specific attempt
                                        if (studentUid) {
                                          const contentUsed = Array.from(contentUsedMap[selectedTopicId] || []);
                                          const attemptRecord = {
                                            id: Math.random().toString(36).substring(7),
                                            timestamp: new Date().toISOString(),
                                            studentName,
                                            studentUid,
                                            topicId: selectedTopicId,
                                            topicTitle: activeTopic.title,
                                            attemptScore: percentage,
                                            contentUsed,
                                            interactionCount: Object.values(interactionCountMap[selectedTopicId] || {}).reduce((a, b) => a + b, 0),
                                            interactionsInSim: interactionCountMap[selectedTopicId]?.sim || 0,
                                            interactionsInSlides: interactionCountMap[selectedTopicId]?.slides || 0,
                                            interactionsInCards: interactionCountMap[selectedTopicId]?.cards || 0,
                                            timeInSimulator: granularTimeMap[selectedTopicId]?.sim || 0,
                                            timeInSlides: granularTimeMap[selectedTopicId]?.slides || 0,
                                            timeInCards: granularTimeMap[selectedTopicId]?.cards || 0,
                                          };
                                          addDoc(collection(db, "quiz_attempts"), attemptRecord).catch(e => console.error("Failed to log quiz attempt", e));
                                        }

                                        // Reset state for next attempt
                                        setContentUsedMap((prev) => ({ ...prev, [selectedTopicId]: new Set() }));
                                        setSelectedAnswerIdx(null);
                                        setIsQuizSubmitted(false);
                                        setActiveQuestionIdx(0);
                                        setScore(0);
                                        setIsPostWizardOpen(true);
                                      }
                                    }}
                                    className="py-2 px-5 bg-slate-900 hover:bg-slate-950 text-white rounded-lg text-xs font-bold cursor-pointer"
                                  >
                                    {activeQuestionIdx < activeTopic.quiz.length - 1
                                      ? "Next Question"
                                      : "Finish Quiz Review"}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "tutor" && (
          <AITutor activeTopic={unlockedTopics.has(selectedTopicId) ? activeTopic : null} />
        )}

      </main>

      {/* Exit Assessment Wizard Modal overlay popup */}
      {isPostWizardOpen && (
        <PostLearningWizard
          topic={activeTopic}
          preConfidence={preConfidenceMap[selectedTopicId] || 3}
          onClose={() => setIsPostWizardOpen(false)}
          onSubmit={handlePostWizardSubmit}
        />
      )}

    </div>
  );
}
