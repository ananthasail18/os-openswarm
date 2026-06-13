/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Sparkles, GraduationCap, RefreshCw, Paperclip } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ChatMessage, TopicInfo } from "../types";

interface AITutorProps {
  activeTopic: TopicInfo | null;
}

export default function AITutor({ activeTopic }: AITutorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load custom initial greeting whenever the student switches the active classroom topic
  useEffect(() => {
    const welcomeText = activeTopic
      ? `Greetings! I am your AI Virtual Professor. I see you are exploring **${activeTopic.title}** (${activeTopic.shortDesc}). How can I help you master this section? Feel free to ask me to write dynamic exam prep problems, explain the visual simulation mechanics step-by-step, or clarify any complex address formulas!`
      : `Greetings learner! I am your virtual Operating Systems Professor. I specialize in Memory Management and Virtual Memory models.\n\nSyllabus topics are actively synchronized with my context buffers. Ask me any question, ask me to create customized exam mockups, or explain paging calculations step-by-step!`;

    setMessages([
      {
        sender: "ai",
        text: welcomeText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  }, [activeTopic]);

  // Handle scrolling of chat box on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsgText = input;
    setInput("");
    setIsLoading(true);

    const userMessage: ChatMessage = {
      sender: "user",
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMsgText,
          topicContext: activeTopic ? { title: activeTopic.title, shortDesc: activeTopic.shortDesc } : null,
          history: messages.slice(-10), // Keep a trailing history of conversational context
        }),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.error || "An unexpected network error occurred.");
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: json.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err: any) {
      console.error("AI tutor communication failure:", err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `⚠️ **System notice:** I was unable to reach the Virtual Professor server. Please ensure the backend server is compiling successfully. Error details: \`${err.message}\``,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm("Do you want to reset your conversation history with the Virtual Professor?")) {
      setMessages([
        {
          sender: "ai",
          text: `Conversation history cleared. Shoot over fresh queries on memory layouts or virtual math!`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Upper header */}
      <div className="p-6 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">AI Virtual Professor</h2>
            <p className="text-xs text-slate-500 font-medium">Loaded with memory syllabus context buffers</p>
          </div>
        </div>

        <button
          onClick={clearChat}
          type="button"
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg border border-slate-200 transition-colors text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset Classroom Chat</span>
        </button>
      </div>

      {/* Messages layout scroll-area */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex flex-col max-w-[80%] ${
              msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start animate-slide-up"
            }`}
          >
            {/* Sender Label */}
            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 mb-1 flex items-center gap-1.5 px-1.5">
              {msg.sender === "ai" ? (
                <>
                  <Sparkles className="h-3 w-3 text-indigo-500 animate-pulse" />
                  <span>Virtual Professor</span>
                </>
              ) : (
                <span>You (Student Account)</span>
              )}
              <span>•</span>
              <span>{msg.timestamp}</span>
            </span>

            {/* Bubble content */}
            <div
              className={`p-4 rounded-2xl text-xs line-relaxed leading-normal select-text shadow-sm border ${
                msg.sender === "user"
                  ? "bg-slate-900 text-white border-slate-900 rounded-tr-none"
                  : "bg-white text-slate-800 border-slate-200 rounded-tl-none pr-6"
              }`}
            >
              {msg.sender === "user" ? (
                <p className="whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="markdown-body text-xs prose prose-slate max-w-none prose-xs leading-normal">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex flex-col items-start max-w-[80%] mr-auto animate-pulse">
            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 mb-1">
              Professor is thinking...
            </span>
            <div className="p-4 bg-white border border-slate-200 rounded-2xl rounded-tl-none">
              <div className="flex items-center gap-3">
                <span className="flex h-2 w-2 bg-slate-900 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="flex h-2 w-2 bg-slate-900 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="flex h-2 w-2 bg-slate-900 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input controls form */}
      <div className="p-6 bg-white border-t border-slate-200 shrink-0">
        <form onSubmit={handleSend} className="flex gap-2 items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              activeTopic
                ? `Query the Professor on ${activeTopic.title}...`
                : "Ask a question about Memory and Virtual translation structures..."
            }
            className="flex-1 rounded-xl border border-slate-200 py-3 px-4 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-hidden text-slate-800 font-semibold"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={`p-3.5 rounded-xl border flex items-center justify-center transition-all ${
              input.trim() && !isLoading
                ? "bg-slate-900 text-white border-slate-900 hover:bg-slate-955 cursor-pointer shadow-sm shadow-slate-900/10"
                : "bg-slate-50 text-slate-350 border-slate-100 cursor-not-allowed"
            }`}
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
