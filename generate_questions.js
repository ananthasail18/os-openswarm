import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function main() {
  const dataPath = path.join(process.cwd(), 'src', 'data.ts');
  let dataContent = fs.readFileSync(dataPath, 'utf-8');

  // Extract topics using a regex that captures the topic ID and the quiz array.
  // We'll just parse the file and inject.
  const topicsMatch = [...dataContent.matchAll(/id:\s*"([^"]+)",[\s\S]*?quiz:\s*\[([\s\S]*?)(?=\n\s*\],\n\s*mindMap:)/g)];

  console.log(`Found ${topicsMatch.length} topics to expand.`);

  for (const match of topicsMatch) {
    const topicId = match[1];
    const quizContent = match[2];
    console.log(`Generating questions for ${topicId}...`);

    const prompt = `
You are an expert operating systems instructor.
I need 3 additional multiple-choice questions about "${topicId}" (related to OS memory management).
Return the questions as a strict JSON array of objects.
Each object must have the following format:
{
  "id": <NUMBER_STARTING_FROM_2>,
  "question": "<QUESTION_TEXT>",
  "options": ["<A>", "<B>", "<C>", "<D>"],
  "answerIndex": <INTEGER_0_TO_3>,
  "explanation": "<EXPLANATION>"
}
Ensure the output is ONLY valid JSON, without Markdown blocks or any other text.
`;

    try {
      const response = await genAI.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        }
      });

      let responseText = response.text().trim();
      const newQuestions = JSON.parse(responseText);

      let newQuizCode = quizContent;
      for (const q of newQuestions) {
        newQuizCode += `,\n      {\n        id: ${q.id},\n        question: ${JSON.stringify(q.question)},\n        options: ${JSON.stringify(q.options)},\n        answerIndex: ${q.answerIndex},\n        explanation: ${JSON.stringify(q.explanation)}\n      }`;
      }

      dataContent = dataContent.replace(match[0], match[0].replace(quizContent, newQuizCode));
      console.log(`✅ Added 3 questions to ${topicId}`);
      
      // Save incrementally
      fs.writeFileSync(dataPath, dataContent, 'utf-8');
    } catch (err) {
      console.error(`❌ Failed to generate for ${topicId}`, err);
    }
  }

  console.log("Finished generating all questions!");
}

main().catch(console.error);
