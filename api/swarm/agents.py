import os
import json
from openai import OpenAI
from .tools import predict_learning_profile

# Initialize OpenRouter Client using the key from environment variables
api_key = os.getenv("OPENROUTER_API_KEY", "")
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=api_key
)
MODEL = "meta-llama/llama-3.1-8b-instruct"

def get_completion(prompt: str) -> str:
    response = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": prompt}]
    )
    return response.choices[0].message.content

def run_rag_agent(pdf_text: str) -> str:
    """
    RAG Agent: Processes raw PDF text and extracts key concepts and a syllabus outline.
    """
    prompt = f"""
    You are the RAG (Retrieval-Augmented Generation) Agent.
    You have been provided with raw text extracted from a PDF document:
    
    [START PDF TEXT]
    {pdf_text[:30000]} # Limit to 30k chars for context window
    [END PDF TEXT]
    
    Analyze this text and extract the core educational concepts, definitions, and a structured syllabus outline.
    This outline will be used by other agents to generate course materials, so ensure it accurately reflects the source material.
    """
    return get_completion(prompt)

def run_evaluator_agent(telemetry_data: dict) -> str:
    """
    Evaluator Agent: Uses the ML tool to predict the profile, then analyzes it.
    """
    profile = predict_learning_profile(telemetry_data)
    
    prompt = f"""
    You are the Evaluator Agent.
    A student's telemetry data and predicted learning profile has been generated:
    Telemetry: {json.dumps(telemetry_data, indent=2)}
    Predicted Profile: {json.dumps(profile, indent=2)}
    
    Analyze this profile and generate actionable insights about their learning style 
    (e.g., if they are visual, active, sensing). Keep it concise and focused on how they learn best.
    """
    return get_completion(prompt)

def run_builder_agent(insights: str, target_topic: str, rag_outline: str = None) -> str:
    """
    Builder Agent: Takes insights from Evaluator and gives precise instructions to the Synthesis Agent.
    """
    rag_context = ""
    if rag_outline:
        rag_context = f"\nCRITICAL INSTRUCTION: You MUST base ALL factual content on this extracted syllabus outline from the uploaded PDF:\n{rag_outline}\nDo NOT use the generic title '{target_topic}', but instead extract a suitable title from the PDF outline."
        
    prompt = f"""
    You are the Builder Agent.
    The Evaluator Agent has provided the following insights about a student:
    {insights}
    {rag_context}
    Your task is to instruct the Synthesis Agent on how to design an educational module. If a PDF outline is provided above, instruct the Synthesis Agent to generate the module entirely based on that PDF content. Otherwise, focus on the topic of '{target_topic}'.
    Give precise instructions. For example, if the student is highly visual, tell the Synthesis Agent to focus on mind maps and diagrams in the slides.
    If they are active, tell it to focus heavily on quizzes and interactive flashcards.
    Keep your instructions clear and direct.
    """
    return get_completion(prompt)

import re

from youtubesearchpython import VideosSearch

def run_synthesis_agent(builder_instructions: str, target_topic: str) -> dict:
    """
    Synthesis Agent: Generates the actual JSON payload formatted like TopicInfo in data.ts.
    Includes retry logic and robust JSON extraction.
    """
    # --- Step 1: Fetch real YouTube videos ---
    media_reels = []
    try:
        videosSearch = VideosSearch(f"{target_topic} computer science explanation", limit=2)
        yt_results = videosSearch.result().get('result', [])
        for v in yt_results:
            media_reels.append({
                "platform": "youtube",
                "url": f"https://www.youtube.com/embed/{v['id']}",
                "title": v.get('title', f"{target_topic} Video")
            })
    except Exception as e:
        print(f"YouTube search error: {e}")
        media_reels = [
            {"platform": "youtube", "url": "https://www.youtube.com/embed/2quKyPnUShQ", "title": f"{target_topic} Explained"}
        ]

    # --- Step 2: Build a clean, strict prompt ---
    topic_id = re.sub(r'[^a-z0-9]+', '_', target_topic.lower()).strip('_')

    prompt = f"""You are the Synthesis Agent. Generate educational content about '{target_topic}'.

The Builder Agent's personalization instructions:
{builder_instructions}

You MUST return a single valid JSON object with NO extra text, NO markdown fences, NO explanation.
The JSON must match this exact schema:

{{
  "id": "{topic_id}",
  "title": "{target_topic}",
  "shortDesc": "A short 1-sentence description",
  "longDesc": "A detailed 2-3 sentence description",
  "category": "Memory Management",
  "slides": [
    {{"id": 1, "title": "Slide Title Here", "points": ["bullet point 1", "bullet point 2", "bullet point 3"]}},
    {{"id": 2, "title": "Another Slide Title", "points": ["point 1", "point 2", "point 3"]}},
    {{"id": 3, "title": "Third Slide", "points": ["point 1", "point 2"]}}
  ],
  "flashcards": [
    {{"id": 1, "front": "Question on front", "back": "Answer on back"}},
    {{"id": 2, "front": "Another question", "back": "Another answer"}},
    {{"id": 3, "front": "Third question", "back": "Third answer"}}
  ],
  "quiz": [
    {{"id": 1, "question": "Quiz question?", "options": ["Option A", "Option B", "Option C", "Option D"], "answerIndex": 0, "explanation": "Why A is correct"}},
    {{"id": 2, "question": "Second question?", "options": ["A", "B", "C", "D"], "answerIndex": 1, "explanation": "Why B is correct"}}
  ],
  "mindMap": "Root Concept -> Sub Topic 1 -> Detail A -> Sub Topic 2 -> Detail B"
}}

RULES:
- Return ONLY the JSON object. No markdown. No code fences. No explanation before or after.
- Generate at least 3 slides, 3 flashcards, and 2 quiz questions.
- All content must be factually accurate and about {target_topic}.
- answerIndex must be a valid 0-based index into the options array.
"""

    # --- Step 3: Call LLM with retry ---
    parsed_content = None
    last_raw = ""
    
    for attempt in range(3):
        try:
            response_text = get_completion(prompt)
            last_raw = response_text
            
            # Strip markdown fences if present
            clean = response_text.strip()
            clean = re.sub(r'^```(?:json)?\s*', '', clean)
            clean = re.sub(r'\s*```$', '', clean)
            clean = clean.strip()
            
            # Find the JSON object boundaries
            start_idx = clean.find('{')
            end_idx = clean.rfind('}')
            if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
                clean = clean[start_idx:end_idx + 1]
            
            parsed_content = json.loads(clean)
            
            # Validate essential fields exist
            if parsed_content.get('title') and parsed_content.get('slides'):
                break
            else:
                print(f"Attempt {attempt + 1}: JSON parsed but missing required fields, retrying...")
                parsed_content = None
                
        except json.JSONDecodeError as e:
            print(f"Attempt {attempt + 1}: JSON parse error: {e}")
            parsed_content = None

    # --- Step 4: Build result, with fallback ---
    if parsed_content is None:
        # Build a guaranteed-valid fallback topic
        parsed_content = {
            "id": topic_id,
            "title": target_topic,
            "shortDesc": f"An AI-generated module on {target_topic}.",
            "longDesc": f"This module covers key concepts of {target_topic}. Content generation encountered issues; this is a simplified fallback.",
            "category": "Memory Management",
            "slides": [
                {"id": 1, "title": f"Introduction to {target_topic}", "points": [f"Overview of {target_topic}", "Key terminology and definitions", "Why this topic matters"]},
                {"id": 2, "title": "Core Concepts", "points": ["Fundamental principles", "How the mechanism works", "Common patterns"]},
                {"id": 3, "title": "Summary & Review", "points": ["Key takeaways", "Common exam questions", "Further reading suggestions"]}
            ],
            "flashcards": [
                {"id": 1, "front": f"What is {target_topic}?", "back": f"A key concept in operating systems memory management."},
                {"id": 2, "front": "Why is it important?", "back": "It helps the OS manage memory efficiently and prevents resource waste."},
                {"id": 3, "front": "What are its main components?", "back": "Refer to the slides for a detailed breakdown of components."}
            ],
            "quiz": [
                {"id": 1, "question": f"Which of the following best describes {target_topic}?", "options": ["A memory management technique", "A CPU scheduling algorithm", "A file system format", "A network protocol"], "answerIndex": 0, "explanation": f"{target_topic} is a memory management technique used by operating systems."}
            ],
            "mindMap": f"{target_topic} -> Definition -> Core Mechanism -> Use Cases -> Performance Impact",
            "_fallback": True,
            "_raw_llm_output": last_raw[:500]
        }

    # Ensure the id and title are always set
    if not parsed_content.get('id'):
        parsed_content['id'] = topic_id
    if not parsed_content.get('title'):
        parsed_content['title'] = target_topic
    
    # Inject the real YouTube media reels (never trust the LLM for URLs)
    parsed_content['mediaReels'] = media_reels

    return parsed_content

