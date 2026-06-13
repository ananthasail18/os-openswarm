/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Award, X } from "lucide-react";
import { TopicInfo } from "../types";

interface PostLearningWizardProps {
  topic: TopicInfo;
  preConfidence: number;
  onClose: () => void;
  onSubmit: (postConfidence: number, difficulty: number, preferredFormat: string, confusionText: string) => void;
}

export default function PostLearningWizard({
  topic,
  preConfidence,
  onClose,
  onSubmit,
}: PostLearningWizardProps) {
  const [step, setStep] = useState<number>(1);
  const [postConfidence, setPostConfidence] = useState<number>(4);
  const [difficulty, setDifficulty] = useState<number>(3);
  const [preferredFormat, setPreferredFormat] = useState<string>("Simulation");
  const [confusionText, setConfusionText] = useState<string>("");

  const formats = [
    { name: "Visual Diagram", value: "Visual" },
    { name: "Interactive Simulation", value: "Simulation" },
    { name: "Articles & Text briefings", value: "Article" },
    { name: "Practice Quizzes", value: "Quiz" },
    { name: "Audio lecture transcripts", value: "Podcast" },
    { name: "Syllabus Slides (PPT)", value: "PPT" },
  ];

  const difficultyLabels = [
    { val: 1, label: "Very Easy" },
    { val: 2, label: "Easy" },
    { val: 3, label: "Medium" },
    { val: 4, label: "Hard" },
    { val: 5, label: "Very Hard" },
  ];

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      onSubmit(postConfidence, difficulty, preferredFormat, confusionText);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const calculateTelemetryShift = () => {
    const delta = postConfidence - preConfidence;
    if (delta > 0) return `+${delta}`;
    return `${delta}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      {/* Modal Card */}
      <div className="bg-white w-full max-w-xl rounded-2xl border border-slate-200 overflow-hidden shadow-xl animate-fade-in flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[10px] tracking-wider uppercase font-bold text-slate-500">
              Step {step} of 3 • Module evaluation
            </span>
            <h3 className="font-bold text-slate-900 text-base">
              Evaluate Module: {topic.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Wizard Progress Line Indicator */}
        <div className="h-1 bg-slate-100 w-full relative">
          <div
            className="h-full bg-slate-900 transition-all duration-350"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {/* Content Body */}
        <div className="p-8 overflow-y-auto flex-1 space-y-6">
          
          {step === 1 && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center space-y-2">
                <div className="inline-flex h-12 w-12 rounded-xl bg-slate-100 text-slate-900 items-center justify-center font-bold text-lg">
                  1
                </div>
                <h4 className="text-lg font-bold text-slate-900">
                  Assess Post-Learning Confidence
                </h4>
                <p className="text-slate-500 text-xs px-6">
                  Now that you have browsed resources, tested theoretical slides, completed the quizzes, and operated the simulations, how confident are you now on <strong className="text-slate-700">{topic.title}</strong>?
                </p>
              </div>

              {/* Slider Input with Dynamic Indicator */}
              <div className="space-y-4 pt-4 border-t border-slate-50">
                <div className="flex justify-between items-center text-xs text-slate-500 font-bold uppercase tracking-wider">
                  <span>Novice (1)</span>
                  <span className="text-slate-900">Current Grade: {postConfidence} / 5</span>
                  <span>Master (5)</span>
                </div>

                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setPostConfidence(val)}
                      className={`flex-1 py-4 px-2 rounded-xl border text-center transition-all ${
                        postConfidence === val
                          ? "bg-slate-900 border-slate-900 text-white font-bold scale-102 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-205 text-slate-700 font-medium"
                      }`}
                    >
                      <div className="text-lg">{val}</div>
                      {val === preConfidence && (
                        <div className="text-[8px] text-amber-500 font-bold uppercase tracking-wider">
                          Started
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Pre vs Post delta visual panel */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 flex items-center justify-between text-xs text-slate-700 font-medium">
                  <span>Pre-Confidence: <strong className="text-slate-950">{preConfidence}</strong></span>
                  <span className="h-4 w-4 rounded bg-slate-200 inline-block text-center flex items-center justify-center font-bold text-[9px] text-slate-700">→</span>
                  <span>Post-Confidence: <strong className="text-slate-950">{postConfidence}</strong></span>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                    postConfidence - preConfidence > 0
                      ? "bg-emerald-100 text-emerald-850"
                      : "bg-slate-200 text-slate-700"
                  }`}>
                    Delta: {calculateTelemetryShift()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center space-y-2">
                <div className="inline-flex h-12 w-12 rounded-xl bg-slate-100 text-slate-900 items-center justify-center font-bold text-lg">
                  2
                </div>
                <h4 className="text-lg font-bold text-slate-900">
                  Reflect on Your Experience
                </h4>
                <p className="text-slate-500 text-xs">
                  Provide metrics regarding memory layout complexity and preferred study formats.
                </p>
              </div>

              {/* Difficulty 1-5 selector */}
              <div className="space-y-2.5 pt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Concept Complexity
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {difficultyLabels.map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setDifficulty(item.val)}
                      className={`py-2.5 px-1.5 rounded-lg border text-center transition-all ${
                        difficulty === item.val
                          ? "bg-slate-900 border-slate-900 text-white font-semibold"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 text-xs"
                      }`}
                    >
                      <div className="text-xs font-bold">{item.val}</div>
                      <div className="text-[10px] scale-90 whitespace-nowrap">{item.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Learning format dropdown/buttons */}
              <div className="space-y-2.5 border-t border-slate-50 pt-4">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Preferred Pedagogical format
                </label>
                <p className="text-[11px] text-slate-500 mb-2">
                  Which mode of materials did you find most instrumental during this topic execution?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {formats.map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setPreferredFormat(f.value)}
                      className={`py-3 px-4 rounded-xl border text-left transition-all ${
                        preferredFormat === f.value
                          ? "bg-slate-900 border-slate-900 text-white font-bold"
                          : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 text-xs font-medium"
                      }`}
                    >
                      <div className="text-xs">{f.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-slide-up">
              <div className="text-center space-y-2">
                <div className="inline-flex h-12 w-12 rounded-xl bg-slate-100 text-slate-900 items-center justify-center font-bold text-lg">
                  3
                </div>
                <h4 className="text-lg font-bold text-slate-900">
                  Describe Remaining Confusion points
                </h4>
                <p className="text-slate-500 text-xs">
                  We use natural language reports to adjust and improve virtual tutoring parameters.
                </p>
              </div>

              {/* Text feedback */}
              <div className="space-y-2.5 pt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Feedback Log (Descriptive)
                </label>
                <textarea
                  value={confusionText}
                  onChange={(e) => setConfusionText(e.target.value)}
                  placeholder="What specifically remains confusing? How can virtual memory models be explained clearer to you? Let the professor know..."
                  rows={4}
                  className="w-full rounded-xl border border-slate-200 p-4 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex gap-3 text-[11px] text-slate-500 leading-relaxed">
                <span>ⓘ</span>
                <span>
                  Submitting completion metrics saves telemetry to the Student Record file. This dynamically registers progress checkpoints and unlocks matching master credentials on your dashboard.
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Footer/Navigation Buttons */}
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          <button
            onClick={handleBack}
            disabled={step === 1}
            type="button"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all border ${
              step > 1
                ? "bg-white hover:bg-slate-100 border-slate-200 text-slate-700 cursor-pointer"
                : "bg-slate-50 text-slate-350 border-slate-100 cursor-not-allowed"
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <button
            onClick={handleNext}
            type="button"
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-950 text-white shadow shadow-slate-900/10 cursor-pointer"
          >
            <span>{step === 3 ? "Complete & Submit Evaluation" : "Continue"}</span>
            {step === 3 ? <CheckCircle2 className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
          </button>
        </div>

      </div>
    </div>
  );
}
