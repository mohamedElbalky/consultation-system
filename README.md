# 🏥 Consultation Management System

A full-stack mini Consultation Management System built with **Django REST Framework** (backend) and **React + Tailwind CSS** (frontend), featuring AI-powered consultation summaries via Gemini.

---

## 📋 Features

- **Patient Management** — Create and list patients (name, DOB, email)
- **Consultation Management** — Create and list consultations with symptoms and diagnosis
- **AI Summaries** — Generate structured AI-powered summaries per consultation (Gemini)
- **Filtering** — Filter consultations by patient
- **Pagination** — All list endpoints paginated
- **Databse** - Using Posgres database
- **API Docs** — Swagger UI at `/swagger/` and ReDoc at `/redoc/`
- **Unit Tests** — pytest suite covering models, views, and serializers
- **Docker** — Full Docker Compose setup

---

## 🗂 Project Structure

```
consultation-system/
├── backend/
│   ├── core/                   # Django project settings & URLs
│   │   ├── settings.py
│   │   ├── urls.py
│   ├── consultations/          # Main app
│   │   ├── models.py           # Patient & Consultation models
│   │   ├── serializers.py      # DRF serializers with validation
│   │   ├── views.py            # ViewSets (patients, consultations, generate-summary)
│   │   ├── ai_service.py       # Gemini integration
│   │   ├── urls.py             # Router URLs
│   │   └── tests.py            # pytest test suite
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── pytest.ini
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├──components/
│   │   ├──hooks/
│   │   ├── App.jsx             # Full React SPA
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
└── docker-compose.yml
```

---

## 🚀 Quick Start (Docker – Recommended)

### Prerequisites
- Docker & Docker Compose installed

### Steps

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd consultation-system

# 2. Set up environment variables
cp backend/.env.example backend/.env
# Edit backend/.env and add your GEMINI_API_KEY

# 3. Launch all services
docker compose --env-file ./backend/.env up --build

# 4. Open the app
# Frontend:  http://localhost:3000
# Frontend: http://172.20.0.4:3000/     (Network)
# Backend:   http://localhost:8000
# Swagger:   http://localhost:8000/swagger/
# ReDoc:     http://localhost:8000/redoc/
```

---

## 🛠 Manual Setup (Without Docker)

### Backend

**Requirements:** Python 3.10+

- Add Postgres database

- Setup project

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env as needed

# Apply migrations
python manage.py migrate

# Start the development server
python manage.py runserver
# → http://localhost:8000
```

### Frontend

**Requirements:** Node.js 18+

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
# → http://localhost:3000
```

---

## 🔑 Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure:

| Variable | Description | Default |
|---|---|---|
| `SECRET_KEY` | Django secret key | insecure default (change in prod!) |
| `DEBUG` | Debug mode | `True` |
| `ALLOWED_HOSTS` | Comma-separated hosts | `localhost,127.0.0.1` |
| `GEMINI_API_KEY` | Gemini API key| - |
| `GEMINI_MODEL` | Gemini model to use | `gemini-3-flash-preview` |
| `POSTGRES_DB` | PostgreSQL database name | `postgres` |
| `POSTGRES_USER` | PostgreSQL username | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `postgres` |
| `POSTGRES_HOST` | PostgreSQL host | `localhost` |
| `POSTGRES_PORT` | PostgreSQL port | `5432` |

---

## 📡 API Reference

All endpoints return JSON. Paginated list endpoints follow this format:
```json
{
  "count": 10,
  "next": "http://localhost:8000/patients/?page=2",
  "previous": null,
  "results": [...]
}
```

### Patients

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/patients/` | List all patients (paginated) |
| `POST` | `/patients/` | Create a new patient |
| `GET` | `/patients/{id}/` | Retrieve a patient |
| `PUT/PATCH` | `/patients/{id}/` | Update a patient |
| `DELETE` | `/patients/{id}/` | Delete a patient |

**Create Patient – Request Body:**
```json
{
  "full_name": "Jane Smith",
  "date_of_birth": "1990-05-15",
  "email": "jane@example.com"
}
```

### Consultations

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/consultations/` | List all consultations (paginated) |
| `POST` | `/consultations/` | Create a new consultation |
| `GET` | `/consultations/{id}/` | Retrieve a consultation |
| `PUT/PATCH` | `/consultations/{id}/` | Update a consultation |
| `DELETE` | `/consultations/{id}/` | Delete a consultation |
| `POST` | `/consultations/{id}/generate-summary/` | Generate AI summary |

**Create Consultation – Request Body:**
```json
{
  "patient": 1,
  "symptoms": "Persistent cough, fever, and fatigue for 5 days",
  "diagnosis": "Suspected viral upper respiratory infection"
}
```

**Filter consultations by patient:**
```
GET /consultations/?patient=1
```

**Search:**
```
GET /consultations/?search=fever
GET /patients/?search=Jane
```

**Full API docs:** http://localhost:8000/swagger/

---

## 🧪 Running Tests

```bash
cd backend
source venv/bin/activate

# Run all tests
pytest

# Run a specific test class
pytest consultations/tests.py::TestConsultationAPI
```

---

### Run tests inside Docker

```bash
docker compose run --rm backend pytest
```

---

## 🏗 Architecture Notes

### AI Service (`consultations/ai_service.py`)

- Attempts real Geminis API call when `GEMINI_API_KEY` is set

### Error Handling

- `400 Bad Request` — Validation errors (missing fields, duplicate email, etc.)
- `404 Not Found` — Resource does not exist
- `500 Internal Server Error` — AI service failure (with detail message)

### Serializer Validation

- `full_name` — min 2 characters, stripped whitespace
- `email` — valid format, unique, lowercased
- `symptoms` — min 5 characters

---

## 🔒 Security Notes (Production Checklist)

- [ ] Change `SECRET_KEY` to a long random value
- [ ] Set `DEBUG=False`
- [ ] Configure `ALLOWED_HOSTS` to your domain
- [ ] Use PostgreSQL instead of SQLite
- [ ] Configure proper `CORS_ALLOWED_ORIGINS`

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11, Django 4.2, DRF 3.14 |
| Frontend | React 18, Vite, Tailwind CSS |
| AI | Gemini (gemini-3-flash-preview) |
| API Docs | drf-yasg (Swagger / ReDoc) |
| Tests | pytest-django |
| Container | Docker + Docker Compose |
