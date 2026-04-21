require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ─── Serve Frontend for Production Deployment ────────────────────────────────
// This allows Render to serve your index.html and UI files
app.use(express.static(path.join(__dirname, "../frontend")));

// ─── Load System Prompt ────────────────────────────────────────────────────────
const systemPromptPath = path.join(__dirname, "prompt", "system.txt");
const SYSTEM_PROMPT = fs.readFileSync(systemPromptPath, "utf-8");

// ─── LLM Client Setup ──────────────────────────────────────────────────────────
// OPTION A — Groq (Active. Install: npm install groq-sdk)
const Groq = require("groq-sdk");
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// OPTION B — Google Gemini (Commented out. Install: npm install @google/generative-ai)
// const { GoogleGenerativeAI } = require("@google/generative-ai");
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Call a real LLM. Swap comments to activate your preferred provider.
 */
async function callLLM(userMessage, conversationHistory = []) {
  // ── GROQ (Active) ─────────────────────────────────────────────────────────
  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant", // Updated to the active, supported Groq model         
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...conversationHistory,
      { role: "user", content: userMessage },
    ],
    temperature: 0.6,
    max_tokens: 512,
  });
  return completion.choices[0].message.content.trim();

  // ── GEMINI (Commented out) ────────────────────────────────────────────────
  // const model = genAI.getGenerativeModel({ 
  //   model: "gemini-2.5-flash", 
  //   systemInstruction: SYSTEM_PROMPT
  // });
  //
  // const formattedHistory = conversationHistory.map((m) => ({
  //   role: m.role === "assistant" ? "model" : "user",
  //   parts: [{ text: m.content }],
  // }));
  //
  // const chat = model.startChat({
  //   history: formattedHistory,
  // });
  //
  // const result = await chat.sendMessage(userMessage);
  // return result.response.text().trim();
}

// ─── POST /api/chat ────────────────────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "message field is required." });
  }

  try {
    const reply = await callLLM(message.trim(), history);
    return res.json({ reply });
  } catch (err) {
    console.error("[/api/chat] LLM error:", err?.message || err);
    return res.status(500).json({
      error: "The AI agent encountered an error. Please try again.",
    });
  }
});

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => res.json({ status: "ok", port: PORT }));

app.listen(PORT, () => {
  console.log(`\n🚀  Agentic Portfolio API running on http://localhost:${PORT}`);
  console.log(`📄  System prompt loaded from: ${systemPromptPath}\n`);
});
