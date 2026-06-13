/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Lock, ArrowRight, Play, Award, HelpCircle } from "lucide-react";
import { TopicInfo } from "../types";

interface PreLearningGateProps {
  topic: TopicInfo;
  onUnlock: (preConfidence: number) => void;
}

export default function PreLearningGate({ topic, onUnlock }: PreLearningGateProps) {
  const [rating, setRating] = useState<number | null>(null);

  const getConfidenceText = (val: number) => {
    switch (val) {
      case 1:
        return "Complete Novice (Never heard of it)";
      case 2:
        return "Vague Idea (Some surface concepts)";
      case 3:
        return "Moderate (I know the core definition)";
      case 4:
        return "Good Understanding (Comfortable explanation)";
      case 5:
        return "Fully Confident (Ready to teach to others)";
      default:
        return "";
    }
  };

  return (
    <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Visual lock status banner */}
      <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-slate-850 rounded-full opacity-30 pointer-events-none" />

        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-[10px] tracking-widest uppercase font-bold bg-indigo-600 text-white px-2.5 py-0.5 rounded-full animate-pulse">
              Ready to Unlock • Click to Start
            </span>
            <h2 className="text-2xl font-bold tracking-tight pt-1">
              Classroom: {topic.title}
            </h2>
            <p className="text-slate-400 text-xs font-semibold">
              Category: {topic.category}
            </p>
          </div>
          <div className="h-12 w-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
            <Lock className="h-5 w-5 text-indigo-400" />
          </div>
        </div>

        <p className="text-slate-300 mt-5 text-sm leading-relaxed border-t border-slate-800 pt-5">
          {topic.shortDesc}
        </p>
      </div>

      <div className="p-8 space-y-6">
        {/* Course Goals Summary */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500">
            What You'll Explore & Simulate
          </h3>
          <ul className="space-y-2.5">
            <li className="flex items-start gap-3 text-sm text-slate-600">
              <span className="h-4.5 w-4.5 rounded-full bg-slate-100 flex items-center justify-center font-bold text-indigo-650 text-[10px] shrink-0 mt-0.5">
                ✓
              </span>
              <span>Fully animated visual interactive environment simulation.</span>
            </li>
            <li className="flex items-start gap-3 text-sm text-slate-600">
              <span className="h-4.5 w-4.5 rounded-full bg-slate-100 flex items-center justify-center font-bold text-indigo-650 text-[10px] shrink-0 mt-0.5">
                ✓
              </span>
              <span>Concept flashcards, slide deck briefings, and self-assessment quizzes.</span>
            </li>
            <li className="flex items-start gap-3 text-sm text-slate-600">
              <span className="h-4.5 w-4.5 rounded-full bg-slate-100 flex items-center justify-center font-bold text-indigo-650 text-[10px] shrink-0 mt-0.5">
                ✓
              </span>
              <span>A personal AI Tutoring chatbot companion loaded with direct memory context.</span>
            </li>
          </ul>
        </div>

        {/* Pre-Confidence Selector */}
        <div className="border-t border-slate-100 pt-6 space-y-4">
          <div className="flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4 text-indigo-500" />
            <h4 className="text-xs uppercase tracking-wider font-bold text-slate-500">
              Pre-Learning Confidence Check
            </h4>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed bg-indigo-50/50 border border-indigo-100/50 p-4.5 rounded-xl">
            🎉 <strong className="text-indigo-950 font-bold">To Unlock this Classroom instantly:</strong> Please evaluate your current level of understanding of <strong className="text-slate-700">{topic.title}</strong> using the scale below, then click <strong className="text-slate-800">"Begin Module Exploration"</strong> to launch all lessons and animated simulators!
          </p>

          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setRating(val)}
                className={`flex-1 py-4 px-2 rounded-xl border text-center transition-all ${
                  rating === val
                    ? "bg-slate-900 border-slate-900 text-white font-bold scale-102 shadow-sm"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-950 font-medium"
                }`}
              >
                <div className="text-lg">{val}</div>
                <div
                  className={`text-[9px] uppercase tracking-wider mt-0.5 ${
                    rating === val ? "text-slate-200" : "text-slate-400"
                  }`}
                >
                  Grade
                </div>
              </button>
            ))}
          </div>

          {rating !== null && (
            <div className="flex justify-center bg-slate-50 py-2.5 px-4 rounded-lg text-xs font-semibold text-slate-800 border border-slate-150 animate-fade-in">
              Active Assessment: {getConfidenceText(rating)}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={() => rating !== null && onUnlock(rating)}
            disabled={rating === null}
            className={`w-full py-4 px-6 rounded-xl flex items-center justify-center gap-2 font-bold text-sm tracking-tight transition-all duration-150 ${
              rating !== null
                ? "bg-slate-900 text-white shadow hover:bg-slate-950 cursor-pointer"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            <span>Begin Module Exploration</span>
            <Play className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
