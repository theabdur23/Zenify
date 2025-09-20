import express from "express";
import dotenv from "dotenv";
dotenv.config();

let openaiClient = null;
if (process.env.OPENAI_API_KEY) {
  // Lazy import to avoid install error when no key
  const OpenAI = (await import("openai")).default;
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const router = express.Router();

/** Simple sentiment detector (rule-based) */
function detectEmotion(t) {
  const s = (t || "").toLowerCase();
  if (/(panic|overwhelmed|terrified|scared|fear|worry|anxious|anxiety)/.test(s)) return "anxious";
  if (/(sad|down|empty|worthless|hopeless|cry|lonely)/.test(s)) return "sad";
  if (/(angry|frustrated|irritated|mad|rage)/.test(s)) return "angry";
  if (/(stressed|pressure|tension|exhausted|burnt|burned)/.test(s)) return "stressed";
  if (/(happy|better|okay|fine|alright|calm|relaxed)/.test(s)) return "neutral";
  return "neutral";
}

/** Variety helper for fallback replies */
function fallbackReply(userText, emotion) {
  const starters = {
    anxious: [
      "That sounds really tough. When anxiety shows up, grounding can help.",
      "I hear the anxiety in that. You’re not alone in feeling this.",
      "Thanks for sharing—anxiety can be intense, but we can take it step by step."
    ],
    sad: [
      "I’m really sorry you’re feeling low.",
      "That sounds heavy. I’m here with you.",
      "Thank you for trusting me with this—it’s okay to feel sad."
    ],
    angry: [
      "I can sense the frustration.",
      "Anger is valid—let’s unpack what’s underneath it.",
      "It’s okay to feel angry. Let’s channel it safely."
    ],
    stressed: [
      "Stress can pile up fast.",
      "That’s a lot to carry—let’s lighten it.",
      "Under pressure, tiny steps help most."
    ],
    neutral: [
      "I’m listening. Tell me more.",
      "Thanks for sharing—how would you describe your mood right now?",
      "Got it. What feels most important to talk about?"
    ]
  };

  const microTips = {
    anxious: [
      "Try 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s (×4).",
      "Name 5 things you see, 4 you feel, 3 you hear—grounding your senses.",
      "Loosen shoulders, drop your jaw, slow your exhale."
    ],
    sad: [
      "Step outside for 3–5 mins of daylight, even on cloudy days.",
      "Write one kind sentence to yourself in a note.",
      "Drink some water and stretch your neck/upper back."
    ],
    angry: [
      "Box breathing: 4-in, 4-hold, 4-out, 4-hold for 1–2 mins.",
      "Take a brisk 5-minute walk to discharge energy.",
      "Write the anger down unfiltered, then tear it up."
    ],
    stressed: [
      "List 3 tasks—circle the smallest and do just 2 minutes.",
      "Put your phone down for 5 minutes and breathe slowly.",
      "Schedule a 10-minute break after your current task."
    ],
    neutral: [
      "If you’d like, rate your mood 1–10 (10 = great).",
      "What happened recently that’s on your mind?",
      "Pick one area: sleep, study, social, body—where should we start?"
    ]
  };

  const pool = starters[emotion] || starters.neutral;
  const tipPool = microTips[emotion] || microTips.neutral;

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const reply =
    `${pick(pool)} ` +
    `If you’d like, we can try something now: ${pick(tipPool)} ` +
    `Or tell me a bit more about what happened.`;

  return reply;
}

// POST /api/chat (or mount at /api/chat in server.js)
router.post("/", async (req, res) => {
  const { message, context } = req.body; // context optional: { name, age, ... }
  const emotion = detectEmotion(message);

  // If OpenAI key exists, use it; else fallback
  if (openaiClient) {
    try {
      const system = [
        "You are MindCare, an empathetic mental-health support chatbot for students.",
        "Goals: validate feelings, encourage small actionable steps, never diagnose, avoid medical claims.",
        "Tone: warm, supportive, brief paragraphs, no judgment.",
        "If risk of self-harm is expressed, gently encourage reaching out to trusted people and local professional resources."
      ].join(" ");

      const namePart = context?.name ? `The student's name is ${context.name}.` : "";
      const emoPart = emotion ? `Detected emotion: ${emotion}. Respond with empathy and a short tip suited to this emotion.` : "";

      const completion = await openaiClient.chat.completions.create({
        model: "gpt-4o-mini", // or "gpt-3.5-turbo" if you prefer
        messages: [
          { role: "system", content: `${system} ${namePart}` },
          { role: "user", content: `${emoPart}\nUser: ${message}` }
        ],
        temperature: 0.7,
      });

      const reply = completion.choices?.[0]?.message?.content?.trim()
        || fallbackReply(message, emotion);

      return res.json({ reply, emotion, source: openaiClient ? "openai" : "fallback" });
    } catch (err) {
      console.error("OpenAI error → using fallback:", err.message);
      const reply = fallbackReply(message, emotion);
      return res.json({ reply, emotion, source: "fallback" });
    }
  } else {
    const reply = fallbackReply(message, emotion);
    return res.json({ reply, emotion, source: "fallback" });
  }
});

export default router;
