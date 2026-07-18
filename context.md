# Project Context & Architecture

This document provides a high-level overview of the OS Memory Management ML Project. It serves as context for developers, researchers, and AI assistants working on the repository.

## 🎯 Project Goal
The primary goal of this project is to collect highly granular telemetry data from students interacting with an educational app. This data is then used to train and run a Machine Learning model that predicts a student's preferred learning style (e.g., Visual, Active, Reflective). By predicting the learning style in real-time, the platform can dynamically adapt its educational delivery.

## 🏗️ Architecture Overview

The system is a hybrid monolith deployed on Vercel:

1. **Frontend (React / Vite):** 
   - Delivers interactive learning modules (Simulators, Slide Decks, Flashcards).
   - Tracks every user interaction (clicks, time spent, quiz scores).
   - Features a hidden Admin Console (`/admin`) for data visualization and CSV exports.

2. **Backend Proxy (Node.js / Express - `server.ts`):**
   - Routes API requests to the Gemini 1.5 Pro AI Tutor.
   - Protected by `express-rate-limit` to prevent malicious API spamming and quota exhaustion.

3. **Machine Learning API (Python / Flask - `api/predict.py`):**
   - A Vercel Serverless Function that receives raw telemetry arrays from the frontend.
   - Runs real-time inference to predict the user's learning profile.

4. **Database (Firebase Firestore):**
   - `telemetry`: Stores granular event logs (confidence gains, time spent per module, mode preferences, ML prediction results).
   - `quiz_attempts`: Stores quiz-specific metrics and tracks chronological attempt numbers per student/topic.
   - Secured by strict `firestore.rules` that allow public writes (for data collection) but block all public updates and deletes to protect the integrity of the ML dataset.

## 📊 Data Pipeline for Machine Learning

1. **Collection:** 
   - The frontend (`src/App.tsx`) monitors how much time a user spends on specific tabs (Simulator vs. Slides) and how many interactive clicks they make.
2. **Real-time Inference:** 
   - When a student finishes a module, the frontend POSTs their metrics to `/api/predict`.
   - The Python backend returns a JSON `learningProfile`.
3. **Storage:** 
   - The frontend appends the `learningProfile` to the `TelemetryRecord` and pushes it to Firestore using `addDoc`.
4. **Export & Analysis:**
   - The researcher logs into `/admin` and clicks **Export CSV**.
   - The exported data can be directly fed into Jupyter Notebooks for further training of Random Forest or Neural Network models.

## 🔐 Security Considerations

- **Firebase Rules:** Never set `allow update, delete: if true;` on Firestore, as this is a public-facing application without user authentication.
- **Rate Limiting:** Gemini API endpoints are strictly rate-limited to 15 requests/min per IP to prevent financial abuse.
- **Admin Dashboard:** Uses client-side password protection (`admin1801`) combined with open Firebase read rules. Do not expose sensitive PII (Personally Identifiable Information) in Firestore, as reads are currently public to allow the Admin Dashboard to function without full Firebase Auth implementation.
