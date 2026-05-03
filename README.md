# Forge — AI Productization Engine

> Turn a vague idea into a complete, structured, sellable digital product.

## What This Is

Forge is a **multi-step guided pipeline** that transforms rough ideas into professional ebooks and blueprints. It is NOT a simple AI content generator — it's a structured engine that forces quality at every step.

**Pipeline:**
1. **Idea Refinement** — Forces specificity (audience, problem, outcome)
2. **Product Thinking** — Defines transformation (before → after) and product promise
3. **Outline Generation** — Creates a logical, high-quality structure
4. **Content Generation** — Section-by-section with streaming output
5. **Enhancement Layer** — Adds checklists, frameworks, real-world scenarios
6. **Sell-Ready Package** — Titles, hooks, descriptions, pricing positioning

**Product Types:**
- **Ebook** — Chapters with narrative, examples, key takeaways
- **Blueprint** — Phases with steps, checklists, checkpoints

---

## Project Structure

```
ai-productization-engine/
├── backend/          → Railway deployment (Node.js + Express)
└── frontend/         → Vercel deployment (React + Vite + Tailwind)
```

---

## Local Development Setup

### Prerequisites
- Node.js 18+
- Anthropic API key

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY and SESSION_SECRET
npm run dev
```

Backend runs on `http://localhost:3001`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

The Vite dev server proxies `/api` requests to the backend automatically.

---

## Environment Variables

### Backend (.env)
```
ANTHROPIC_API_KEY=your_key_here
SESSION_SECRET=any_random_string_here
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (Vercel environment)
```
VITE_API_URL=https://your-railway-backend-url.up.railway.app/api
```

---

## Deployment

### Backend → Railway

1. Create a new Railway project
2. Connect your GitHub repo
3. Set root directory to `/backend`
4. Add environment variables in Railway dashboard:
   - `ANTHROPIC_API_KEY`
   - `SESSION_SECRET`
   - `NODE_ENV=production`
   - `FRONTEND_URL=https://your-vercel-app.vercel.app`
5. Deploy — Railway uses `railway.toml` for config

### Frontend → Vercel

1. Create a new Vercel project
2. Connect your GitHub repo
3. Set root directory to `/frontend`
4. Add environment variable:
   - `VITE_API_URL=https://your-railway-backend.up.railway.app/api`
5. Deploy — Vercel uses `vercel.json` for config

---

## API Reference

### Session
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/pipeline/session/start` | Start a new pipeline session |
| GET | `/api/pipeline/session` | Get current session state |
| GET | `/api/pipeline/session/context` | Get full accumulated context |
| DELETE | `/api/pipeline/session` | Reset session |

### Steps
| Method | Endpoint | Body |
|--------|----------|------|
| POST | `/api/pipeline/step/idea-refinement` | `{ rawIdea, isEdit? }` |
| POST | `/api/pipeline/step/product-thinking` | `{ beforeState?, afterState?, tone?, isEdit? }` |
| POST | `/api/pipeline/step/outline` | `{ customOutline?, isEdit? }` |
| GET | `/api/pipeline/step/content/stream` | SSE stream |
| POST | `/api/pipeline/step/enhancements` | `{}` |
| POST | `/api/pipeline/step/sell-ready` | `{}` |

---

## Architecture Notes

### Forward Invalidation
When a user edits a previous step, all downstream steps are marked as **stale** and cleared from context. The system prompts the user to regenerate from that point forward. This ensures coherence — content always reflects the most current product definition.

### Context Accumulation
Each step enriches a shared context object. By step 4 (content generation), the AI prompt contains: refined concept + audience + problem + transformation promise + tone + full outline. This is why output quality is high — the AI knows exactly what it's building.

### Streaming Content
Content is generated section-by-section using Server-Sent Events (SSE). The frontend renders each section as it completes, giving users real-time feedback on a process that may take 1-2 minutes total.

---

## Build Phases

- [x] **Phase 1** — Foundation: Backend, Claude client, pipeline engine, session, base routes, frontend shell
- [ ] **Phase 2** — Step modules 2-3: Product Thinking + Outline UI components
- [ ] **Phase 3** — Step 4: Content Generation with streaming UI
- [ ] **Phase 4** — Steps 5-6: Enhancement + Sell-Ready UI
- [ ] **Phase 5** — PDF Export: Puppeteer templates for both product types
- [ ] **Phase 6** — Polish + Deploy

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + Tailwind CSS |
| State | Zustand |
| Backend | Node.js + Express |
| AI | Claude Sonnet 4 (Anthropic SDK) |
| Sessions | express-session |
| PDF Export | Puppeteer (Phase 5) |
| Deploy FE | Vercel |
| Deploy BE | Railway |
