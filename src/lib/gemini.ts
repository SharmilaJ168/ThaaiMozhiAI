import type { LanguageCode, ClassLevel, QuizQuestion } from '../types';
import { getLanguage } from '../config';

const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function getApiKey(): string | undefined {
  return import.meta.env.VITE_GEMINI_API_KEY;
}

export function isGeminiConfigured(): boolean {
  const key = getApiKey();
  return !!key && key.trim().length > 0;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

async function callGemini(prompt: string, systemInstruction?: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Gemini API key not configured');

  const body: Record<string, unknown> = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  };

  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const res = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error: ${res.status} ${errText.slice(0, 200)}`);
  }

  const data: GeminiResponse = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned empty response');
  return text.trim();
}

// ---- Translation ----

export async function geminiTranslate(
  text: string,
  lang: LanguageCode
): Promise<string> {
  const langOpt = getLanguage(lang);
  const prompt = `Translate the following English text into ${langOpt.label} (${langOpt.nativeLabel}).
Return ONLY the translated text, nothing else. Do not add quotes, explanations, or notes.

English text:
"${text}"`;

  return callGemini(prompt);
}

// ---- Child-friendly explanation ----

export async function geminiExplain(
  text: string,
  classLevel: ClassLevel,
  lang: LanguageCode
): Promise<{ en: string; translated: string }> {
  const langOpt = getLanguage(lang);

  const prompt = `You are a friendly teacher for primary school Class ${classLevel} students in India.
Given this lesson text, create a simple, child-friendly explanation suitable for Class ${classLevel} students.

Return your answer as valid JSON with exactly these fields:
{
  "en": "simple explanation in English (2-3 sentences, age-appropriate for Class ${classLevel})",
  "translated": "the same explanation translated into ${langOpt.label} (${langOpt.nativeLabel})"
}

Return ONLY the JSON object, no markdown, no extra text.

Lesson text:
"${text}"`;

  const raw = await callGemini(prompt);
  const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(cleaned);
  return {
    en: parsed.en ?? '',
    translated: parsed.translated ?? '',
  };
}

// ---- Quiz generation ----

export async function geminiQuiz(
  text: string,
  classLevel: ClassLevel,
  lang: LanguageCode
): Promise<QuizQuestion[]> {
  const langOpt = getLanguage(lang);

  const prompt = `You are a quiz generator for primary school Class ${classLevel} students in India.
Based on the lesson text below, generate 4 multiple-choice questions appropriate for Class ${classLevel}.

Each question must have exactly 4 options and one correct answer.
Questions and options must be in both English and ${langOpt.label} (${langOpt.nativeLabel}).

Return your answer as valid JSON array with exactly this structure:
[
  {
    "questionEn": "question in English",
    "questionTranslated": "question in ${langOpt.label}",
    "optionsEn": ["option A", "option B", "option C", "option D"],
    "optionsTranslated": ["translated A", "translated B", "translated C", "translated D"],
    "correctIndex": 0
  }
]

Rules:
- correctIndex is 0-based (0-3)
- Generate exactly 4 questions
- Make questions fun and age-appropriate for Class ${classLevel}
- Return ONLY the JSON array, no markdown, no extra text

Lesson text:
"${text}"`;

  const raw = await callGemini(prompt);
  const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
  const parsed = JSON.parse(cleaned) as Array<{
    questionEn: string;
    questionTranslated: string;
    optionsEn: string[];
    optionsTranslated: string[];
    correctIndex: number;
  }>;

  return parsed.slice(0, 5).map((q, idx) => ({
    id: `gemini-q-${idx}`,
    questionEn: q.questionEn,
    questionTranslated: q.questionTranslated,
    optionsEn: q.optionsEn,
    optionsTranslated: q.optionsTranslated,
    correctIndex: q.correctIndex,
  }));
}
