# 🛡️ PhishGuard AI

> Real-time phishing and scam detection powered by heuristic analysis and Google Gemini AI.

---

## Problem Statement

Phishing attacks and online scams are one of the fastest-growing cybersecurity threats worldwide. Millions of users fall victim every year to deceptive URLs, fraudulent emails, and social-engineering messages that bypass traditional filters. There is a clear need for an intelligent, real-time tool that can instantly evaluate suspicious links and text — without requiring deep technical expertise from the user.

---

## Project Description

**PhishGuard AI** is a full-stack web application that allows users to scan URLs and text messages for phishing indicators in real time. Users submit a URL or message, and the system:

1. **Normalizes & sanitizes** input (Unicode normalization, PII redaction, zero-width character stripping).
2. **Performs heuristic analysis** — checking for suspicious TLDs, phishing keywords, excessive subdomains, urgency language, and more.
3. **Protects against SSRF** — resolves DNS, validates IPs, and sandboxes all outbound fetches before probing URLs.
4. **Returns a risk classification** — `Safe`, `Suspicious`, or `Dangerous` — with a confidence score and plain-English explanations.
5. **Integrates Google Gemini AI** for deeper semantic understanding of phishing intent beyond rule-based heuristics.

The platform also features a **role-based authentication system** (Admin / User), a **support ticket system**, **scan caching**, and **rate limiting** to ensure security and performance.

---

## Google AI Usage

### Tools / Models Used

- **Google Gemini API** (`@google/genai` SDK)
- Model: `gemini-2.0-flash` (via Google AI Studio)

### How Google AI Was Used

Google Gemini is integrated into the analysis pipeline to provide **semantic phishing intent detection**. When a URL or message is submitted:

- The Gemini model receives a structured prompt with the sanitized input and is asked to reason about whether the content exhibits characteristics of phishing, social engineering, or scam behavior.
- Gemini's natural language understanding complements the heuristic engine by catching subtle manipulations (e.g., impersonation language, urgency framing, trust exploitation) that pure rule-based systems miss.
- The AI response is parsed and merged with the heuristic score to produce a unified **risk report** with confidence rating and detailed explanation bullets.

This hybrid approach — deterministic heuristics + generative AI reasoning — makes PhishGuard significantly more robust than either method alone.

---

## Proof of Google AI Usage

Screenshots of Gemini API integration and AI-generated analysis are in the `/proof` folder:

![AI Proof](./proof/screenshot1.png)

---

## Screenshots

![Dashboard](./assets/screenshot1.png)
![Scan Result](./assets/screenshot2.png)

---

## Demo Video

📹 [Watch Demo on Google Drive](#)

*(Max 3 minutes — shows login, URL scan, text scan, and Admin dashboard)*

---

## Tech Stack

| Layer      | Technology                          |
|------------|--------------------------------------|
| Frontend   | React 19, TypeScript, Tailwind CSS v4 |
| Backend    | FastAPI (Python), Uvicorn            |
| AI         | Google Gemini API (`@google/genai`)  |
| HTTP       | httpx (async), Axios                 |
| Validation | Pydantic v2                          |
| Build Tool | Vite 6                               |

---

## Key Features

- 🔍 **URL & Text Scanning** — Dual-mode input for phishing detection
- 🤖 **AI-Powered Analysis** — Google Gemini semantic reasoning
- 🔒 **SSRF Protection** — DNS pinning + IP validation before any outbound fetch
- ⚡ **Scan Caching** — 1-hour TTL cache to avoid redundant requests
- 🚦 **Rate Limiting** — 100 requests per 15-minute window per IP
- 🧹 **PII Redaction** — Strips emails, phone numbers, and card numbers from logs
- 👥 **Role-Based Auth** — Admin and User roles with separate dashboards
- 🎫 **Support Tickets** — Users can raise tickets; Admins can manage them
- 🌙 **Dark Mode** — Fully themed UI with smooth transitions

---

## Installation Steps

```bash
# Clone the repository
git clone <your-repo-link>

# Go to project folder
cd phishguard-ai

# Install Node dependencies
npm install

# Install Python dependencies
pip install -r requirements.txt
```

### Environment Setup

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

| Variable           | Description                        |
|--------------------|------------------------------------|
| `GEMINI_API_KEY`   | Your Google Gemini API key         |

### Run the Project

```bash
# Start both backend (FastAPI) and frontend (Vite) concurrently
npm start
```

- **Frontend** → `http://localhost:5173`
- **Backend API** → `http://localhost:8000`
- **API Health Check** → `http://localhost:8000/api/health`

### Default Login Credentials

| Role  | Email                   | Password |
|-------|-------------------------|----------|
| Admin | admin@phishguard.ai     | admin    |
| User  | user@phishguard.ai      | user     |

---

## Project Structure

```
phishguard-ai/
├── main.py              # FastAPI backend — heuristics, SSRF, rate limiting, auth
├── requirements.txt     # Python dependencies
├── src/
│   ├── App.tsx          # Main React application & routing
│   ├── components/      # UI components (Dashboard, Scanner, Tickets, etc.)
│   ├── types.ts         # Shared TypeScript types
│   └── index.css        # Global styles & Tailwind config
├── index.html           # HTML entry point
├── vite.config.ts       # Vite + proxy config
├── package.json         # Node scripts & dependencies
├── .env.example         # Environment variable template
├── proof/               # Google AI usage screenshots
└── assets/              # Project screenshots
```

---

## API Endpoints

| Method | Endpoint               | Description                        |
|--------|------------------------|------------------------------------|
| POST   | `/api/login`           | Authenticate user by role          |
| POST   | `/api/analyze`         | Scan URL or text for phishing      |
| GET    | `/api/tickets`         | Fetch tickets (role-filtered)      |
| POST   | `/api/tickets`         | Create a support ticket            |
| PATCH  | `/api/tickets/{id}`    | Update ticket status/priority      |
| GET    | `/api/health`          | Health check                       |

---

## License

MIT License © 2026 PhishGuard AI Team
