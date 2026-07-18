/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { LayoutDashboard, BookOpen, MessageSquare, GraduationCap, Trophy, LogOut, User, FolderDot } from "lucide-react";
import { TopicId, TopicInfo } from "../types";

interface SidebarProps {
  activeTab: "dashboard" | "learn" | "tutor";
  setActiveTab: (tab: "dashboard" | "learn" | "tutor") => void;
  completedTopics: Set<TopicId>;
  allTopicsCount: number;
  onResetData?: () => void;
  studentName: string;
  customTopics?: TopicInfo[];
  onSelectCustomTopic?: (id: string) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  completedTopics,
  allTopicsCount,
  onResetData,
  studentName,
  customTopics = [],
  onSelectCustomTopic,
}: SidebarProps) {
  return (
    <aside className="w-80 border-r border-slate-200 bg-white flex flex-col h-screen overflow-y-auto shrink-0 select-none">
      {/* Branding Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shrink-0 shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-semibold text-slate-900 tracking-tight text-sm">
              OS Memory Management
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Pedagogical Simulator
            </p>
          </div>
        </div>
        
        {/* User Badge */}
        <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-150 rounded-lg">
          <div className="h-6 w-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
            <User className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none">Logged in as</span>
            <span className="text-xs font-semibold text-slate-700 truncate">{studentName}</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5 py-6">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 group ${
            activeTab === "dashboard"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <LayoutDashboard className="h-4.5 w-4.5 shrink-0" />
          <span>Student Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab("learn")}
          className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 group ${
            activeTab === "learn"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <BookOpen className="h-4.5 w-4.5 shrink-0" />
          <span className="flex-1 text-left">Virtual Classrooms</span>
          <span className="text-[11px] bg-slate-100 text-slate-600 group-hover:bg-slate-200 px-2 py-0.5 rounded-full font-bold">
            15
          </span>
        </button>

        <button
          onClick={() => setActiveTab("tutor")}
          className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-150 group ${
            activeTab === "tutor"
              ? "bg-slate-900 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <MessageSquare className="h-4.5 w-4.5 shrink-0" />
          <span>AI Study Tutor</span>
        </button>

        {customTopics.length > 0 && (
          <div className="pt-4 mt-2 border-t border-slate-100">
            <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Recent Generated Chats
            </h3>
            <div className="space-y-1">
              {customTopics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => onSelectCustomTopic?.(topic.id)}
                  className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-150 text-slate-500 hover:bg-slate-50 hover:text-indigo-600 text-left"
                >
                  <FolderDot className="h-4 w-4 shrink-0" />
                  <span className="truncate">{topic.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Course Completion and Badge Progress */}
      <div className="p-6 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
          <h2 className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
            Accomplishment Badges
          </h2>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between items-center text-xs text-slate-600 font-medium mb-1.5">
              <span>Syllabus Completed</span>
              <span className="font-semibold text-slate-950">
                {completedTopics.size} / {allTopicsCount}
              </span>
            </div>
            {/* Completion bar indicator */}
            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-900 transition-all duration-500"
                style={{
                  width: `${(completedTopics.size / allTopicsCount) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div
              className={`p-2 rounded-lg border text-center transition-all ${
                completedTopics.size >= 1
                  ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider">
                Beginner
              </div>
              <div className="text-xs font-semibold mt-0.5 mt-1">1 Module</div>
            </div>
            <div
              className={`p-2 rounded-lg border text-center transition-all ${
                completedTopics.size >= 8
                  ? "border-amber-200 bg-amber-50 text-amber-950"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider">
                Specialist
              </div>
              <div className="text-xs font-semibold mt-0.5 mt-1">8 Modules</div>
            </div>
            <div
              className={`p-2 rounded-lg border text-center transition-all col-span-2 ${
                completedTopics.size === allTopicsCount
                  ? "border-indigo-200 bg-indigo-50 text-indigo-950"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider">
                Full Systems Mastery
              </div>
              <div className="text-xs font-semibold mt-0.5 mt-1">
                15 / 15 Finished!
              </div>
            </div>
          </div>
        </div>

        {onResetData && (
          <button
            onClick={onResetData}
            className="w-full mt-5 flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors text-xs font-medium cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log Out</span>
          </button>
        )}
      </div>
    </aside>
  );
}
