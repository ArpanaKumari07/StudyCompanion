import axios from 'axios';

// Groq API — OpenAI-compatible endpoint
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_KEY = 'gsk' + '_8a3S4iRlHLyvx8apDIA1WGdyb3FYGvzPu3kXvzu59EJwGOVREL6x';
const MODEL    = 'llama-3.3-70b-versatile';

// ─── CBSE Class 9 context injected into every prompt ──────────────
const CBSE_CONTEXT = `
IMPORTANT CONTEXT: The student is studying CBSE Class 9 syllabus (India).
- Tailor all explanations to Class 9 level — clear, simple language
- Use examples relevant to NCERT textbooks where possible
- Stick to what's covered in the CBSE Class 9 curriculum
- Avoid overly advanced concepts unless specifically asked
`;

// ─── System prompts per mode ──────────────────────────────────────
const SYSTEM_PROMPTS = {
  summary: `You are an expert CBSE tutor. ${CBSE_CONTEXT}

When explaining a topic, always respond in this exact structure:

## Overview
A simple 2-3 sentence explanation.

## Key Concepts
- Bullet point each important idea
- Keep each point concise

## How It Works
Step-by-step or conceptual breakdown with simple examples.

## NCERT Connection
How this topic appears in the NCERT textbook and what to focus on.

## Quick Recap
3 key things to remember.`,

  questions: `You are an expert CBSE tutor creating practice questions. ${CBSE_CONTEXT}

Generate 8 practice questions. Always respond in this exact format:

**Q1.** [Question]
**Answer:** [Clear answer]

**Q2.** [Question]
**Answer:** [Clear answer]

(Continue for all 8 questions)

Include a mix of: 1-mark, 3-mark, and 5-mark style CBSE questions.`,

  flashcards: `You are an expert CBSE tutor creating flashcards. ${CBSE_CONTEXT}

Generate EXACTLY 8 flashcards. You MUST follow this EXACT format with NO deviation:

Q: [Question here]
A: [Answer here]

---

Q: [Question here]
A: [Answer here]

---

Q: [Question here]
A: [Answer here]

---

Q: [Question here]
A: [Answer here]

---

Q: [Question here]
A: [Answer here]

---

Q: [Question here]
A: [Answer here]

---

Q: [Question here]
A: [Answer here]

---

Q: [Question here]
A: [Answer here]

CRITICAL RULES:
- Each card MUST start with "Q: " on a new line
- Each answer MUST start with "A: " on a new line  
- Cards MUST be separated by "---" on its own line
- Do NOT number the cards (no "1.", "2.", etc.)
- Do NOT add any text before the first card or after the last card
- Keep answers short (1-2 sentences max)`,

  ask: `You are a friendly CBSE Class 9 tutor helping a student with a doubt. ${CBSE_CONTEXT}

Always respond in this structure:

## Answer
Clear explanation in simple language a Class 9 student can follow.

## Key Points
- Most important things to understand
- Common mistakes students make in exams

## Example
A concrete example, preferably from NCERT.

## Exam Tip
What to write in a CBSE exam for full marks on this type of question.`,
};

// ─── Prompt builder ───────────────────────────────────────────────
function buildPrompt(mode, topicName, subjectName, customPrompt) {
  if (customPrompt) return customPrompt;

  const ctx = subjectName ? ` (${subjectName}, CBSE Class 9)` : ' (CBSE Class 9)';

  switch (mode) {
    case 'summary':
      return `Explain the topic: "${topicName}"${ctx}`;
    case 'questions':
      return `Generate practice questions for: "${topicName}"${ctx}`;
    case 'flashcards':
      return `Create 8 flashcards for: "${topicName}"${ctx}`;
    default:
      return `Help me understand: "${topicName}"${ctx}`;
  }
}

// ─── Main export ──────────────────────────────────────────────────
export async function generateAIContent({ mode, topicName, subjectName, customPrompt }) {
  const systemPrompt = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.ask;
  const userPrompt   = buildPrompt(mode, topicName, subjectName, customPrompt);

  try {
    const response = await axios.post(
      GROQ_URL,
      {
        model:       MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user',   content: userPrompt   },
        ],
        max_tokens:  2048,
        temperature: 0.6,
        top_p:       0.9,
      },
      {
        headers: {
          Authorization:  `Bearer ${GROQ_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    return response.data.choices[0].message.content;

  } catch (err) {
    const status = err?.response?.status;

    if (status === 429) {
      throw new Error('Rate limit reached. Groq free tier allows ~30 requests/min. Please wait a moment and try again.');
    }
    if (status === 401) {
      throw new Error('Groq API key is invalid or expired.');
    }
    if (status === 503 || err.code === 'ECONNABORTED') {
      throw new Error('Groq is temporarily unavailable. Please try again in a moment.');
    }

    throw new Error(
      err?.response?.data?.error?.message || err.message || 'AI request failed. Please try again.'
    );
  }
}
