# SupportAI

AI Customer Support for Every Nigerian Business. Deploy a multilingual AI bot (English, Pidgin, Yoruba, Hausa) to your website in 5 minutes.

## Quick Start

### 1. Clone & Install

```bash
git clone <repo>
cd supportai
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and fill in:

| Variable | How to get |
|---|---|
| `MONGODB_URI` | MongoDB Atlas free tier or local Docker |
| `JWT_SECRET` | Any 32+ char random string |
| `JWT_REFRESH_SECRET` | Any different 32+ char random string |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com) — free |
| `GROQ_API_KEY` | [Groq Console](https://console.groq.com) — free |

### 3. Start MongoDB (local dev)

```bash
docker-compose up -d
```

### 4. Seed Demo Data

```bash
npm run seed
```

This creates the **Lagoon Kitchen** demo business with:
- Login: `demo@lagoonkitchen.com` / `Demo1234!`
- Bot with full knowledge base (menu, delivery, FAQ)
- Sample conversations in all 4 languages
- Sample leads

### 5. Build Widget

```bash
npm run build --workspace=widget
```

### 6. Start Dev Servers

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/health

## Production Deploy

### Vercel (Frontend)

```bash
# In /client
vercel
```

Set env: `VITE_API_URL=https://your-backend.onrender.com/api` and `VITE_SOCKET_URL=https://your-backend.onrender.com`

### Render (Backend)

1. Create new Web Service
2. Root: `/server`
3. Build: `npm install && npx tsc`
4. Start: `node dist/app.js`
5. Set all env variables in Render dashboard

## Widget Embedding

After creating a bot, get the embed code from Dashboard → Settings → Embed Codes:

```html
<script src="https://your-backend.onrender.com/widget/BOT_ID.js"></script>
```

Paste before `</body>` on any website.

## Architecture

```
supportai/
├── client/      React 19 + Vite + Tailwind — dashboard + landing page
├── server/      Express + TypeScript — REST API + Socket.IO
├── widget/      Vanilla JS embed — zero dependencies, < 50KB
└── shared/      TypeScript types shared across packages
```

## AI Stack

- **Primary**: Google Gemini 2.0 Flash-Lite (1000 req/day free)
- **Fallback**: Groq Llama 3.3 70B (14,400 req/day free) — automatic when Gemini quota exhausted
- **Embeddings**: Google `text-embedding-004` for RAG
- **RAG**: Cosine similarity search, top-4 chunks injected into prompt
