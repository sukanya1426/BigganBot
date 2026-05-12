# Science Chatbot

LLM-powered science chatbot with authentication, chat history, and real-time messaging.

## Prerequisites
- Node.js 18+
- Docker and Docker Compose
- Ollama installed locally or via Docker

## Quickstart (Development)
1. Copy environment files:
   - backend/.env.example to backend/.env
   - frontend/.env.local.example to frontend/.env.local
2. Start dependencies:
   - docker compose up -d postgres ollama
3. Install and run backend:
   - cd backend
   - npm install
   - npm run migrate:up
   - npm run dev
4. Install and run frontend:
   - cd frontend
   - npm install
   - npm start

## Docker Compose (All Services)
- docker compose up --build

## Notes
- Ollama default endpoint: http://localhost:11434
- Backend API: http://localhost:3000/api
- Frontend: http://localhost:3000 (via nginx in compose)
