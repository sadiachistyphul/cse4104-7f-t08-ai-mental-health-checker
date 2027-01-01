# AI Mental Health Checker

A web application that helps people check in on their mental well-being. Developed by Team CSE4104-7F-T08 for Software Development III at Northern University of Business and Technology, Khulna.

**It does not diagnose and is not medical advice.** In an emergency in Bangladesh, call 999.

## Team
| Name | Role |
|---|---|
| Sadia Chisty Phul | Team Leader, AI Integration, Database, Testing |
| Ishrat Binte Zaman | Frontend Developer |
| Nusrat Jahan Anika | Backend Developer |

## Features
- Registration with consent, JWT login, protected and admin routes
- PHQ-9 and GAD-7 style self-assessments with rule-based scoring
- Mood, stress and sleep tracking with a trend chart
- Rule-based crisis support message
- Wellness library, profile management and admin panel

AI reflections use Google Gemini (see ai/README.md). Set GEMINI_API_KEY and GEMINI_MODEL in backend/.env. Use made-up test data only.

## Technology
React, Vite, Tailwind CSS, React Router, Axios, Recharts, Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt

## Run locally
Backend (create `backend/.env` with: PORT, NODE_ENV, CLIENT_URL, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN):

    cd backend
    npm install
    node src/seed/seed.js
    npm run dev

Frontend (copy `frontend/.env.example` to `frontend/.env`):

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

To make a registered user an admin, run in `backend`:

    npm run make-admin -- user@example.com
