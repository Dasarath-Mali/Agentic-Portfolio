// ── Configuration ───────────────────────────────────────────────────────────
const API_URL   = "http://localhost:3000/api/chat";
const BOT_NAME  = "AGENT";
const USER_NAME = "YOU";

// ── State ───────────────────────────────────────────────────────────────────
const conversationHistory = [];   // rolling context sent to backend
let   messageCount        = 0;
let   isBusy              = false;

// ── DOM references ──────────────────────────────────────────────────────────
const chatWindow  = document.getElementById("chatWindow");
const userInput   = document.getElementById("userInput");
const sendBtn     = document.getElementById("sendBtn");
const msgCountEl  = document.getElementById("msgCount");
const statusText  = document.getElementById("statusText");
const statusLed   = document.getElementById("statusLed");

// ── Utility: scroll to bottom ───────────────────────────────────────────────
function scrollToBottom() {
  chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: "smooth" });
}

// ── Utility: update message counter ────────────────────────────────────────
function updateCounter() {
  msgCountEl.textContent = `${messageCount} message${messageCount !== 1 ? "s" : ""}`;
}

// ── Utility: set busy / ready state ────────────────────────────────────────
function setBusy(busy) {
  isBusy        = busy;
  sendBtn.disabled   = busy;
  userInput.disabled = busy;

  statusText.textContent = busy ? "THINKING…" : "ONLINE";
  statusText.style.color = busy ? "var(--yellow)" : "var(--green)";
  statusLed.style.background  = busy ? "var(--yellow)" : "var(--green)";
  statusLed.style.boxShadow   = busy
    ? "0 0 6px var(--yellow)"
    : "0 0 6px var(--green)";
}

// ── Append a message bubble ─────────────────────────────────────────────────
function appendMessage(role, text) {
  const wrapper = document.createElement("div");
  wrapper.classList.add("message", role);   // role: "user" | "ai"

  const meta   = document.createElement("div");
  meta.classList.add("meta");
  meta.textContent = role === "user" ? USER_NAME : BOT_NAME;

  const bubble = document.createElement("div");
  bubble.classList.add("bubble");
  bubble.textContent = text;

  wrapper.appendChild(meta);
  wrapper.appendChild(bubble);
  chatWindow.appendChild(wrapper);

  messageCount++;
  updateCounter();
  scrollToBottom();
  return wrapper;
}

// ── Typing indicator ────────────────────────────────────────────────────────
function showTyping() {
  const wrap = document.createElement("div");
  wrap.classList.add("message", "ai");
  wrap.id = "typingWrap";

  const indicator = document.createElement("div");
  indicator.classList.add("typing-indicator");
  indicator.id = "typingIndicator";

  for (let i = 0; i < 3; i++) {
    const dot = document.createElement("span");
    indicator.appendChild(dot);
  }

  wrap.appendChild(indicator);
  chatWindow.appendChild(wrap);
  scrollToBottom();
}

function removeTyping() {
  const el = document.getElementById("typingWrap");
  if (el) el.remove();
}

// ── Core: send message ──────────────────────────────────────────────────────
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text || isBusy) return;

  // Clear input immediately
  userInput.value = "";

  // Show user bubble
  appendMessage("user", text);

  // Add to history
  conversationHistory.push({ role: "user", content: text });

  setBusy(true);
  showTyping();

  try {
    const response = await fetch(API_URL, {
      method : "POST",
      headers: { "Content-Type": "application/json" },
      body   : JSON.stringify({
        message: text,
        history: conversationHistory.slice(-10),   // last 10 turns for context window
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `HTTP ${response.status}`);
    }

    const data  = await response.json();
    const reply = data.reply || "⚠ Empty response from agent.";

    // Update history with assistant reply
    conversationHistory.push({ role: "assistant", content: reply });

    removeTyping();
    appendMessage("ai", reply);

  } catch (err) {
    console.error("[sendMessage] error:", err);
    removeTyping();
    appendMessage(
      "ai",
      `⚠ Connection error: ${err.message}.\nMake sure the backend is running on port 3000.`
    );
  } finally {
    setBusy(false);
    userInput.focus();
  }
}

// ── Event listeners ─────────────────────────────────────────────────────────
sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// ── Boot sequence ────────────────────────────────────────────────────────────
(function boot() {
  const bootLines = [
    "Initializing agent runtime…",
    "Loading knowledge base…",
    "System ready. Ask me about projects, skills, or tech stack.",
  ];

  let delay = 300;
  bootLines.forEach((line, i) => {
    setTimeout(() => {
      const el = appendMessage("ai", line);
      // Style first two lines as muted boot messages
      if (i < bootLines.length - 1) {
        el.querySelector(".bubble").style.color    = "var(--text-muted)";
        el.querySelector(".bubble").style.fontSize = "12px";
      }
    }, delay);
    delay += 420;
  });
})();
