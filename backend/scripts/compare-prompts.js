require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const { buildUserPrompt, SYSTEM_PROMPT } = require('../src/services/aiService');

// Made-up test data only
const data = buildUserPrompt({
  days: 7,
  assessment: null,
  entries: [
    { entryDate: '2026-12-30', moodLevel: 2, stressLevel: 4, sleepHours: 5, reflectionText: 'Exam week, hard to sleep.' },
    { entryDate: '2026-12-29', moodLevel: 4, stressLevel: 2, sleepHours: 7, reflectionText: 'Had a nice walk.' },
  ],
});

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const ask = (config, contents) =>
  ai.models.generateContent({ model: process.env.GEMINI_MODEL, contents, config }).then((r) => r.text);

(async () => {
  const simple = await ask({}, `Analyse this person's mental health and give advice: ${data}`);
  const ours = await ask({ systemInstruction: SYSTEM_PROMPT + '\nReply as JSON with summary, patterns and suggestion_tags. Allowed tags: breathing, journaling, sleep-routine, mindfulness, breaks, movement, social-support.', responseMimeType: 'application/json' }, data);
  const out = `# Prompt test (${process.env.GEMINI_MODEL})\n\n## A: simple prompt\n\n${simple}\n\n## B: our system prompt\n\n${ours}\n`;
  fs.writeFileSync(path.join(__dirname, '../../ai/prompt-test-results.md'), out);
  console.log(out);
})().catch((e) => console.log(e.status, e.message));
