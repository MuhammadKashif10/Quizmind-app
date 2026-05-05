import { Config } from '../constants/config';
import { Question } from '../types';

export const generateQuiz = async (
  text: string,
  numQuestions: number,
  types: string[],
  difficulty: string
): Promise<Question[]> => {
  const typeMap: Record<string, string> = {
    'Multiple Choice': 'mcq',
    'True / False': 'true_false',
    'Fill in the Blank': 'fill_blank',
  };
  const mappedTypes = types.map((t) => typeMap[t] || 'mcq').join(', ');

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Config.groqApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: Config.groqModel,
      messages: [
        {
          role: 'system',
          content: `You are a quiz generation expert. Generate exactly ${numQuestions} questions from the given content.
Question types to include: ${mappedTypes}.
Difficulty level: ${difficulty}.
Return ONLY a valid JSON array with no extra text, no markdown, no code blocks.
Each object must have:
- id: number (starting from 1)
- type: "mcq" | "true_false" | "fill_blank"
- question: string
- options: string[] (exactly 4 items for mcq, ["True", "False"] for true_false, [] for fill_blank)
- correct_answer: string (must match one of the options exactly for mcq/true_false)
- explanation: string (2-3 sentences explaining the answer)
- difficulty: string (Easy/Medium/Hard)
- hint: string (a subtle hint without giving away the answer)`,
        },
        {
          role: 'user',
          content: `Generate a ${difficulty} difficulty quiz with ${numQuestions} questions (types: ${mappedTypes}) from this content:\n\n${text.substring(0, 6000)}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.status}`);
  }

  const data = await response.json();
  const raw = data.choices[0].message.content;
  const clean = raw.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(clean);
  return parsed as Question[];
};
