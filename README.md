<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# OS Memory Management Pedagogical Simulator

An interactive, AI-powered educational web application designed to teach complex Operating Systems Memory Management concepts (like Paging, Page Tables, and Address Translation). 

Built with React, TailwindCSS, Firebase, and the Google Gemini API, this platform acts as both a learning environment for students and a powerful data collection engine for educational researchers.

## ✨ Key Features

* **🧠 AI Virtual Professor:** A context-aware chatbot powered by Gemini 1.5 Pro that guides students, explains complex formulas, and dynamically generates practice problems based on the student's current topic.
* **🎮 Interactive Visual Simulators:** Drag-and-drop memory allocation simulators that help students visualize abstract concepts like page tables and frames.
* **📚 Multi-Modal Learning:** Content is delivered through interactive simulations, traditional slide decks, and flashcards to cater to different learning styles.
* **📊 Deep Learning Analytics:** Tracks granular telemetry data (e.g., seconds spent in the simulator vs slides, exact click counts per space) to identify student learning styles.
* **📈 Admin Dashboard:** A comprehensive, password-protected dashboard to visualize student confidence gains, quiz scores, and difficulty ratings.
* **📥 CSV Export for Machine Learning:** One-click CSV exports of granular student interaction data, perfectly formatted to be fed into a Random Forest machine learning model for predicting student learning styles.

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* A Google Gemini API Key
* A Firebase Project (with Firestore enabled)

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
   Create a `.env` file in the root directory and add your API keys:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

## ☁️ Deployment

This project is configured to be deployed seamlessly on **Vercel**.
1. Connect your GitHub repository to Vercel.
2. In your Vercel Project Settings, add all the environment variables listed in the `.env` section above.
3. Deploy!
