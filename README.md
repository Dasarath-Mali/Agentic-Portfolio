# Agentic Portfolio Terminal

A web-based chat interface where visitors can talk to an AI agent that acts as your personal representative.

## Quick Start

### 1. Install & Run the Backend
```bash
cd backend
npm install
node server.js
```
Server starts at http://localhost:3000

### 2. Open the Frontend
- Drop your `profile.jpg` into the `frontend/` folder
- Open `frontend/index.html` in a browser (or use VS Code Live Server)

### 3. Plug In a Real LLM

Create `backend/.env`:
```env
# Choose one:
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxx
# or
GEMINI_API_KEY=AIzaxxxxxxxxxxxxxxxxxxxxxxxxx
```

Then in `backend/server.js`, uncomment the matching SDK block and remove the dummy response block.

Install the SDK for your chosen provider:
```bash
# Groq
npm install groq-sdk

# Gemini
npm install @google/generative-ai
```

## Project Structure
```
agentic-portfolio/
├── frontend/
│   ├── index.html        # Chat UI
│   ├── style.css         # CRT / dark terminal styles
│   ├── script.js         # Chat logic & fetch calls
│   └── profile.jpg       # ← Add your photo here
├── backend/
│   ├── server.js         # Express API server
│   ├── package.json
│   └── prompt/
│       └── system.txt    # AI agent personality & knowledge
```
