# AI Support Ticket System

A fully containerized Support Ticket System with AI-powered classification, built with Django REST Framework, React, and PostgreSQL.

## Features

- 🎫 **Ticket Management** — Create, view, and update support tickets
- 🤖 **AI Classification** — Gemini AI auto-suggests category and priority as you type
- 🔍 **Filtering & Search** — Filter by status, priority, category; search title/description
- 📊 **Analytics Dashboard** — Real-time stats with DB-level aggregation
- 🐳 **Fully Dockerized** — One command to run everything

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite |
| Backend | Django 5 + Django REST Framework |
| Database | PostgreSQL 15 |
| AI | Google Gemini (`gemini-2.0-flash`) |
| Orchestration | Docker Compose |

## Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- A [Gemini API key](https://aistudio.google.com/app/apikey) (free)

### 1. Get the code
Download or clone this repository, then navigate into the project folder.

### 2. Configure environment
Create a `.env` file in the project root:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run
```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api/ |

## API Reference

### Tickets CRUD

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tickets/` | List all tickets |
| `POST` | `/api/tickets/` | Create a ticket |
| `PATCH` | `/api/tickets/{id}/` | Update ticket (e.g. status) |
| `DELETE` | `/api/tickets/{id}/` | Delete ticket |

### Filtering (`GET /api/tickets/`)
```
?search=payment      # search title + description
?status=open         # open | in_progress | resolved | closed
?priority=high       # low | medium | high | critical
?category=billing    # billing | technical | account | general
```

### AI & Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/tickets/classify/` | AI-classify a description |
| `GET` | `/api/tickets/stats/` | Aggregated statistics |

**Classify example:**
```bash
curl -X POST http://localhost:8000/api/tickets/classify/ \
  -H "Content-Type: application/json" \
  -d '{"description": "My internet keeps dropping"}'
# Returns: {"suggested_category": "technical", "suggested_priority": "high"}
# On LLM failure: {"suggested_category": null, "suggested_priority": null}
```

## Ticket Fields

| Field | Type | Values |
|-------|------|--------|
| `title` | string | max 200 chars |
| `description` | text | |
| `category` | enum | `billing` · `technical` · `account` · `general` |
| `priority` | enum | `low` · `medium` · `high` · `critical` |
| `status` | enum | `open` · `in_progress` · `resolved` · `closed` |

## Project Structure

```
├── backend/
│   ├── tickets/
│   │   ├── models.py        # Ticket model
│   │   ├── serializers.py   # DRF serializer
│   │   ├── views.py         # TicketViewSet + classify + stats
│   │   ├── urls.py          # API router
│   │   └── utils.py         # Gemini integration
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── api.js
│       ├── App.jsx
│       └── components/
│           ├── TicketForm.jsx      # Submit + AI classify UX
│           ├── TicketList.jsx      # List + filters
│           └── StatsDashboard.jsx  # Analytics
├── docker-compose.yml
└── .env                     # Create this — see Quick Start
```
