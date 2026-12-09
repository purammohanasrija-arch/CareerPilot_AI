# CareerPilot AI

**Your AI-powered companion from student to professional.**

CareerPilot AI is a beginner/intermediate-friendly career development application built for the Build Your First AI App 2026 hackathon. It uses React, FastAPI, Gemini and PyMuPDF to help students understand and improve their career readiness.

## Live Demo

- **Web App (Vercel)**: https://career-pilot-ai-pied-nine.vercel.app/
- **API Docs (Render)**: https://careerpilot-ai-5clp.onrender.com/docs

## Features

- **Resume Analyzer:** Upload a PDF or paste resume text to receive a score, strengths, improvement suggestions, detected skills and suggested roles.
- **Job Description Matcher:** Compare resume text with a job description and identify matching and missing skills.
- **Interview Preparation:** Generate role-specific technical, HR and behavioral questions with example answers and tips.
- **Career Roadmap:** Generate a practical 6–8 week learning plan with topics, practice tasks and portfolio projects.

## Architecture

```text
React + Vite frontend
       |
       | HTTP / JSON and multipart form data
       v
FastAPI backend
       |
       +---- PyMuPDF (PDF text extraction)
       |
       +---- Google Gemini API (AI analysis)
```

## Requirements

- Python 3.10+
- Node.js 18+
- A Google Gemini API key from https://aistudio.google.com/app/apikey

Check the current Gemini API model availability, free-tier limits and terms for your account. The model is configurable using `GEMINI_MODEL`.

## Run locally

### 1. Backend

Open a terminal:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**Windows Command Prompt**
```cmd
.venv\Scripts\activate.bat
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment file:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

Edit `backend/.env` and set your own key:

```env
GEMINI_API_KEY=your_actual_key
GEMINI_MODEL=gemini-2.5-flash
FRONTEND_ORIGINS=http://localhost:5173
```

Do not commit `.env` or share your API key.

Start the API:

```bash
uvicorn main:app --reload
```

Backend: http://localhost:8000  
API documentation: http://localhost:8000/docs

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux**
```bash
cp .env.example .env
```

Run the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/analyze-resume` | Resume analysis |
| POST | `/api/job-match` | Resume/job comparison |
| POST | `/api/interview` | Interview question generation |
| POST | `/api/roadmap` | Learning roadmap generation |

## Deployment

- **Backend (Render)**: Deploy [backend](backend) using [render.yaml](render.yaml) (`pip install -r requirements.txt` and `uvicorn main:app --host 0.0.0.0 --port $PORT`), and configure `GEMINI_API_KEY`, `GEMINI_MODEL`, and `FRONTEND_ORIGINS` (your Vercel URL) in Render environment variables.
- **Frontend (Vercel)**: Import the repository with **Root Directory** set to `frontend`, build command `npm run build`, output directory `dist`, and set `VITE_API_URL` to your deployed Render backend URL.

## Privacy and limitations

- The starter app does not save resumes or analysis history to a database.
- PDF text is extracted in memory and sent to Gemini for analysis. Do not upload confidential or sensitive documents.
- AI-generated scores and recommendations are estimates, not hiring decisions or guarantees.
- Review AI output for accuracy. It may miss context or make mistakes.
- This starter version has no authentication, persistent user accounts, rate limiting or production-grade monitoring. Add these before a public production launch.
- Gemini usage may be subject to quotas, availability and provider terms.

## Hackathon originality and AI disclosure

Suggested disclosure (edit to accurately reflect your actual work):

> I designed and implemented the CareerPilot AI application, including its React interface, FastAPI endpoints, PDF text extraction workflow, prompt design and integration with the Gemini API. I used Gemini to generate career-analysis content and may use AI coding assistants during development. Third-party libraries and services are credited in this repository. I reviewed, tested and adapted the code and take responsibility for my submitted work.

List any additional AI coding tools you actually use. Do not claim features or testing that you have not completed.

## Suggested demo flow

1. Open the dashboard.
2. Paste a sample resume or upload a PDF.
3. Run Resume Analyzer and explain the score, strengths and improvement areas.
4. Paste a sample job description into Job Matcher.
5. Generate interview questions for a selected role.
6. Generate a weekly career roadmap.
7. Explain the AI model, architecture, privacy limitations and your own contribution.

## Future enhancements

- SQLite user profiles and saved analysis history.
- Authentication and secure user sessions.
- Resume export and downloadable PDF reports.
- Progress tracking and completed learning tasks.
- More robust input validation, API rate limiting and deployment monitoring.

## License

Add a license if you choose to distribute this project publicly. Credit all third-party dependencies and resources according to their licenses.
