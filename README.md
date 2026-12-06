# PlacementPulse – Student Placement & Analytics Platform

PlacementPulse is a full-stack placement management application for colleges. It helps manage students, companies, job opportunities and applications, while providing SQL-powered placement analytics.

## Tech stack
- **Database:** MySQL 8
- **Backend:** Python, FastAPI, SQLAlchemy
- **Frontend:** React, Vite, JavaScript
- **Analytics:** SQL aggregate queries and Chart.js-ready API data
- **Deployment tools:** Docker Compose

## Features
- Create, view and manage student records.
- Register recruiting companies and job opportunities.
- Track applications and their statuses.
- View placement metrics: total students, placed students, placement rate and average package.
- View department-wise placement statistics and application status breakdown.
- REST API with interactive Swagger documentation.

## Project structure
```
PlacementPulse-SQL/
├── backend/
│   ├── app/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   └── requirements.txt
├── database/
│   ├── schema.sql
│   └── sample_data.sql
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   └── package.json
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Run locally

### 1. Start MySQL
Install MySQL 8 and create a database named `placementpulse`, or use Docker Compose:

```bash
docker compose up -d db
```

### 2. Configure the backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
```

Copy the root `.env.example` to `.env` and update the MySQL username/password. Then run:

```bash
uvicorn app.main:app --reload
```

API: http://localhost:8000  
Swagger docs: http://localhost:8000/docs

### 3. Start the frontend
Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Useful SQL concepts demonstrated
Primary and foreign keys, relational joins, GROUP BY, HAVING, aggregate functions, indexes, views, subqueries and conditional aggregation.

## Main API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/students | List students |
| POST | /api/students | Add a student |
| GET | /api/companies | List companies |
| POST | /api/companies | Add a company |
| GET | /api/jobs | List job openings |
| POST | /api/jobs | Add a job opening |
| GET | /api/applications | List applications |
| POST | /api/applications | Create an application |
| GET | /api/analytics/overview | Placement summary |
| GET | /api/analytics/departments | Department-wise metrics |
| GET | /api/analytics/status | Application status counts |

## Notes
- This is an educational portfolio project. Use synthetic/demo data only.
- Do not commit real credentials. Keep secrets in your local `.env` file.
- The backend creates its tables on startup. The SQL files are also provided for learning and manual database setup.

## Author
**Laxmi** – [GitHub](https://github.com/Laxmi0406)
