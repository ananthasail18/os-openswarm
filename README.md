# OS Memory Management AI Simulator (OpenSwarm)

An interactive, AI-powered educational web application designed to teach Operating Systems Memory Management concepts. It dynamically collects user telemetry data to predict student learning styles using Machine Learning, and orchestrates a **Multi-Agent Swarm** to synthesize personalized, adaptive learning materials (slides, flashcards, quizzes, mind maps, and curated YouTube video reels).

This platform serves as the front-end data collection engine, real-time inference interface, and adaptive output viewer for a hybrid AI educational system.

---

## 🛠️ Technical Stack

### 1. Frontend & Client-Side
* **Core:** React (TypeScript) + Vite
* **Styling:** CSS
* **Visualization & Analytics:** Recharts (Bento-box charts for pre- vs. post-confidence shifts, learning modes, complexity curves, and quiz performance metrics)
* **Icons:** Lucide React

### 2. Machine Learning & Telemetry
* **Model:** Random Forest Classifier (Multi-output classifiers trained on granular user interaction patterns to predict student learning profiles)
* **Prediction Server:** Flask Python API endpoint (`/api/predict`) serving pre-trained classifiers (`joblib` serialized pipelines with standard scalers)
* **Telemetry Collection:** Tracks granular events:
  * Total interaction count
  * Average reflection time per module
  * Visual interactive simulator duration vs. slide/card reading duration
  * Concept quiz scores
  * Navigation jump/revisit counts

### 3. Multi-Agent Swarm Orchestrator (OpenSwarm)
* **Framework:** Custom Swarm Orchestrator (`api/swarm/orchestrator.py`)
* **LLM Engine:** Meta Llama-3.1-8B-Instruct (via OpenRouter API)
* **Swarm Roles:**
  * **RAG Agent:** Extracts structured syllabus outlines from uploaded PDF documents using `pdfplumber`.
  * **Evaluator Agent:** Ingests student telemetry logs, triggers the Random Forest ML classifier, and identifies the student's learning profile (Active/Reflective, Sensing/Intuitive, Sequential/Global, Visual/Verbal).
  * **Builder Agent:** Translates the Evaluator's cognitive profile insights and the RAG syllabus outline into customized module formatting instructions (e.g., specifying slide depth, interactive flashcard targets, or mind map structures).
  * **Synthesis Agent:** Builds a clean JSON curriculum node containing custom slides, evaluation flashcards, practice quizzes, interactive mapping diagrams, and triggers real-time search queries for curated computer science YouTube videos using the `youtubesearchpython` API.

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* Python 3.9+
* Google Gemini API Key / OpenRouter API Key
* Firebase Project (Firestore enabled)

### Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ananthasail18/os-openswarm.git
   cd os-openswarm
   ```

2. **Install frontend dependencies:**
   ```bash
   npm install
   ```

3. **Install python server dependencies:**
   ```bash
   pip install -r api/requirements.txt
   ```

4. **Configure Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   
   # Server API Keys
   OPENROUTER_API_KEY=your_openrouter_api_key
   ```

5. **Run the application:**
   - **Frontend:** `npm run dev`
   - **Python API Server:** `python local_flask.py`

