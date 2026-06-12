# VentureScope

AI-powered Venture Capital Due Diligence Platform — 7 specialized AI agents analyze a startup in parallel and produce a structured investment memo in ~40 seconds.

## Architecture

- **Backend:** FastAPI + SQLite + ChromaDB (RAG) + Groq LLM
- **Frontend:** React + Vite + Tailwind + Framer Motion
- **Agents:** Market, Founder, Competitor, Financial, Risk, Critic, Reconciler

## Local Setup

### Backend
\`\`\`bash
pip install -r requirements.txt
python setup_rag.py
uvicorn api.main:app --reload --port 8000
\`\`\`

### Frontend
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

## Environment Variables

Create a \`.env\` file in the root:
\`\`\`
GROQ_API_KEY=your_groq_api_key
JWT_SECRET=your_random_secret_key
\`\`\`

## API Docs

Once running, visit \`http://localhost:8000/docs\` for Swagger UI.