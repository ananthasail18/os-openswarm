/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header for telemetry tracking
let checkApiKeyAndInitialize = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. AI Tutor chat will be disabled.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const ai = checkApiKeyAndInitialize();

// Define Telemetry interface
interface LoggedTelemetry {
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
  studentName?: string;
}

// Prepare file system telemetry DB file paths
// NOTE: Vercel serverless functions have read-only filesystems except for /tmp.
// Data written to /tmp will not persist across cold starts.
const DB_DIR = process.env.VERCEL ? "/tmp/data" : path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "telemetry_db.json");

// Ensure DB Directory and File exist, seed initial historical log data if empty
const seedInitialTelemetry: LoggedTelemetry[] = [
  {
    id: "historical_1",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    topicId: "paging",
    topicTitle: "Paging",
    preConfidence: 2,
    postConfidence: 4,
    difficultyRating: 3,
    feedbackText: "Visualizing virtual address mapping through the page map table was very helpful. I understand the math now.",
    preferredLearningMode: "Simulation",
    quizScore: 75,
    timeSpentSeconds: 420,
  },
  {
    id: "historical_2",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    topicId: "fifo",
    topicTitle: "FIFO Page Replacement",
    preConfidence: 3,
    postConfidence: 5,
    difficultyRating: 2,
    feedbackText: "FIFOs replacement is easy to understand, but Belady's anomaly is quite a surprising phenomenon!",
    preferredLearningMode: "Simulation",
    quizScore: 100,
    timeSpentSeconds: 310,
  },
  {
    id: "historical_3",
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    topicId: "thrashing",
    topicTitle: "Thrashing",
    preConfidence: 1,
    postConfidence: 4,
    difficultyRating: 4,
    feedbackText: "The sliding curve simulation helps explain why overloading the queue collapses performance.",
    preferredLearningMode: "Visual",
    quizScore: 50,
    timeSpentSeconds: 650,
  },
];

const loadTelemetry = (): LoggedTelemetry[] => {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(seedInitialTelemetry, null, 2));
      return seedInitialTelemetry;
    }
    const rawData = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(rawData);
  } catch (err) {
    console.error("Error managing telemetry local database, falling back to cached state:", err);
    return seedInitialTelemetry;
  }
};

const saveTelemetry = (data: LoggedTelemetry[]) => {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error saving telemetry data locally:", err);
  }
};

// --- ADMIN AUTH MIDDLEWARE ---

const adminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const expectedToken = process.env.ADMIN_TOKEN || "admin1801";
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ success: false, error: "Unauthorized: Missing Bearer token." });
    return;
  }
  const token = authHeader.slice(7);
  if (token !== expectedToken) {
    res.status(403).json({ success: false, error: "Forbidden: Invalid admin token." });
    return;
  }
  next();
};

// --- ADMIN API ROUTES ---

// A1. Get all telemetry (admin)
app.get("/api/admin/telemetry", adminAuth, (req, res) => {
  const data = loadTelemetry();
  res.json({ success: true, data });
});

// A2. Delete a specific telemetry record by ID (admin)
app.delete("/api/admin/telemetry/:id", adminAuth, (req, res) => {
  const { id } = req.params;
  const data = loadTelemetry();
  const filtered = data.filter((r) => r.id !== id);
  if (filtered.length === data.length) {
    res.status(404).json({ success: false, error: "Record not found." });
    return;
  }
  saveTelemetry(filtered);
  res.json({ success: true, deleted: id });
});

// A3. Aggregate stats (admin)
app.get("/api/admin/stats", adminAuth, (req, res) => {
  const data = loadTelemetry();

  if (data.length === 0) {
    res.json({ success: true, stats: null });
    return;
  }

  // Per-topic aggregation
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

  // Learning mode distribution
  const modeCounts: Record<string, number> = {};
  data.forEach((r) => {
    modeCounts[r.preferredLearningMode] = (modeCounts[r.preferredLearningMode] || 0) + 1;
  });

  // Timeline: group by date
  const timelineMap: Record<string, number> = {};
  data.forEach((r) => {
    const date = r.timestamp.slice(0, 10);
    timelineMap[date] = (timelineMap[date] || 0) + 1;
  });
  const timeline = Object.entries(timelineMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, submissions: count }));

  // Overall stats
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

  res.json({
    success: true,
    stats: {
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
    },
  });
});

// --- API ROUTES ---

// 1. Get Logged Telemetry
app.get("/api/telemetry", (req, res) => {
  const data = loadTelemetry();
  res.json({ success: true, data });
});

// 2. Add New Telemetry Event
app.post("/api/telemetry", (req, res) => {
  const {
    topicId,
    topicTitle,
    preConfidence,
    postConfidence,
    difficultyRating,
    feedbackText,
    preferredLearningMode,
    quizScore,
    timeSpentSeconds,
    studentName,
  } = req.body;

  if (!topicId || preConfidence === undefined || postConfidence === undefined) {
    res.status(400).json({ success: false, error: "Missing required telemetry fields." });
    return;
  }

  const currentData = loadTelemetry();
  const newRecord: LoggedTelemetry = {
    id: `telemetry_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    timestamp: new Date().toISOString(),
    topicId,
    topicTitle: topicTitle || topicId,
    preConfidence: Number(preConfidence),
    postConfidence: Number(postConfidence),
    difficultyRating: Number(difficultyRating) || 3,
    feedbackText: feedbackText || "",
    preferredLearningMode: preferredLearningMode || "Simulation",
  };
  
  if (studentName) newRecord.studentName = studentName;
  if (quizScore !== undefined) newRecord.quizScore = Number(quizScore);
  if (timeSpentSeconds !== undefined) newRecord.timeSpentSeconds = Number(timeSpentSeconds);

  currentData.push(newRecord);
  saveTelemetry(currentData);

  res.json({ success: true, data: newRecord });
});

// 3. Reset All Telemetry
app.post("/api/telemetry/reset", (req, res) => {
  saveTelemetry([]);
  res.json({ success: true, data: [] });
});

// 4. Client AI Chat Tutor Channel Proxy (to hide keys)
app.post("/api/tutor", async (req, res) => {
  const { message, topicContext, history } = req.body;

  if (!message) {
    res.status(400).json({ success: false, error: "Message content required." });
    return;
  }

  if (!ai) {
    res.status(503).json({
      success: false,
      error: "AI Services are currently unconfigured. Please check GEMINI_API_KEY environment variable in settings.",
    });
    return;
  }

  const topicPromptContext = topicContext
    ? `The student is currently viewing the topic "${topicContext.title}" (Concept explanation: ${topicContext.shortDesc}).`
    : "";

  const systemInstruction = `You are a helpful, encouraging, and highly knowledgeable Operating Systems Professor specializing in Virtual Memory and Memory Management.
Your duty is to assist students learning OS concepts.
Help them understand paging, page tables, address translation math, segmentation, fragmentation, demand paging, various page allocation schemes (First/Best/Worst fit), page replacement algorithms (FIFO, LRU, Optimal), thrashing, and TLBs.

Provide clear, structured, brief explanations using markdown, bold emphasis, Bullet points, or simple text-based diagrams for memory allocations.
Do NOT give long, overwhelming blocks of text. Keep explanations friendly and academic. If asked to do math, explain the steps step-by-step.
${topicPromptContext}`;

  try {
    // Format conversation history for Gemini chat if present
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      });
    }
    // Append the active prompt
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I was unable to formulate a response. Please request again.";
    res.json({ success: true, reply });
  } catch (error: any) {
    console.error("Gemini API server-side dispatch error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "An error occurred while connecting with the AI Study assistant.",
    });
  }
});

// --- VITE AND STATIC ASSETS INTEGRATION ---

async function startServer() {
  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    const viteMod = "vite";
    const { createServer: createViteServer } = await import(/* @vite-ignore */ viteMod);
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.path.startsWith("/api")) {
        next();
      } else {
        res.sendFile(path.join(distPath, "index.html"));
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[OK] Server listening at http://localhost:${PORT}`);
  });
}

// Export for Vercel Serverless Functions
export default app;

if (!process.env.VERCEL) {
  startServer();
}
