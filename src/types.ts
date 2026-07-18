/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TopicId = string;

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface Flashcard {
  id: number;
  front: string;
  back: string;
}

export interface Slide {
  id: number;
  title: string;
  points: string[];
}

export interface TopicInfo {
  id: TopicId;
  title: string;
  shortDesc: string;
  longDesc: string;
  category: "Structures" | "Algorithms" | "Concepts";
  slides: Slide[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  mindMap: string;
  mediaReels?: { platform: string; url: string; title: string }[];
}

export interface TelemetryRecord {
  id: string;
  timestamp: string;
  studentName?: string;
  studentUid?: string;
  topicId: TopicId;
  topicTitle: string;
  preConfidence: number;
  postConfidence: number;
  difficultyRating: number; // 1-5
  feedbackText: string;
  preferredLearningMode: string; // "Visual" | "Simulation" | "Article" | "Quiz" | "Podcast" | "PPT"
  quizScore?: number; // Highest quiz score as percentage 0-100
  timeSpentSeconds?: number; // Active time spent on module
  interactionCount?: number; // Clicks/drags in learning module
  timeInSimulator?: number; // Seconds spent in 'sim' tab
  timeInSlides?: number; // Seconds spent in 'slides' tab
  timeInCards?: number; // Seconds spent in 'cards' tab
  interactionsInSim?: number; // Clicks in 'sim' tab
  interactionsInSlides?: number; // Clicks in 'slides' tab
  interactionsInCards?: number; // Clicks in 'cards' tab
  learningProfile?: Record<string, string>; // e.g. { ActiveReflective: "Active", ... }
  attemptNumber?: number; // Client-side calculated
}

export interface QuizAttemptRecord {
  id: string;
  timestamp: string;
  studentName?: string;
  studentUid?: string;
  topicId: TopicId;
  topicTitle: string;
  attemptScore: number;
  contentUsed: string[];
  interactionCount?: number; // Total Clicks/drags before this attempt
  timeInSimulator?: number;
  timeInSlides?: number;
  timeInCards?: number;
  interactionsInSim?: number;
  interactionsInSlides?: number;
  interactionsInCards?: number;
  attemptNumber?: number; // Client-side calculated
}

export interface ChatMessage {
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}
