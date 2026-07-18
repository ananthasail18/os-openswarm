# OS Memory Management AI Simulator

An interactive, AI-powered educational web application designed to teach Operating Systems Memory Management concepts while dynamically collecting telemetry data to predict student learning styles using Machine Learning.

This platform serves as the front-end data collection engine and real-time inference interface for a Machine Learning project on adaptive education.

## ✨ Key Features

* **🧠 Real-Time ML Predictions:** As students interact with the platform, their granular telemetry data is sent to a Python Serverless Function (`/api/predict`) that runs inference on a pre-trained ML model to classify their learning style.
* **🎓 AI Virtual Professor:** A context-aware chatbot powered by Gemini that guides students, explains complex formulas, and dynamically generates practice problems based on the student's current topic.
* **🎮 Interactive Visual Simulators:** Drag-and-drop memory allocation simulators that help students visualize abstract concepts like page tables, TLB, and segmentation.
* **📊 Deep Learning Analytics & Telemetry:** Tracks highly granular data (e.g., seconds spent in the simulator vs slides, exact click counts per space, attempt scores) and securely stores it in Firebase Firestore.
* **📈 Admin Console (`/admin`):** A comprehensive dashboard to visualize student confidence gains, quiz scores, chronological event logs, and their ML-predicted learning profiles.
* **🔒 Secure by Design:** Implements `express-rate-limit` on the backend to prevent API spam and strict Firebase Security Rules (`firestore.rules`) to guarantee the integrity of the ML dataset against unauthorized modifications or deletions.

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* Python 3.9+ (For local ML testing)
* Google Gemini API Key
* Firebase Project (Firestore enabled)

### Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ananthasail18/os-memory-management.git
   cd os-memory-management
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   
   # For local server testing
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

## ☁️ Architecture & Deployment

This project utilizes a hybrid architecture and is configured to be deployed on **Vercel**:
* **Frontend:** React + TailwindCSS (Vite).
* **Node.js Backend:** Express (`server.ts`) handles rate-limiting and acts as a secure proxy for the Gemini AI Tutor.
* **Python Backend:** Flask (`api/predict.py`) handles the real-time Machine Learning predictions.
* **Database:** Firebase Firestore securely handles telemetry storage.

### Deploying to Vercel
1. Connect your GitHub repository to Vercel.
2. Ensure Vercel automatically detects the `vercel.json` configuration.
3. In your Vercel Project Settings, add all the environment variables listed in the `.env` section, plus `GEMINI_API_KEY`.
4. Deploy!

### Securing Firebase
Ensure you copy the contents of `firestore.rules` into your Firebase Console > Firestore > Rules tab to protect your collected ML data.
