from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from .database import Base, engine, get_db
from . import models, schemas

Base.metadata.create_all(bind=engine)

app = FastAPI(title="PlacementPulse API", version="1.0.0",
              description="Student placement management and SQL analytics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Welcome to PlacementPulse API", "docs": "/docs"}

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.get("/api/students", response_model=list[schemas.StudentOut])
def list_students(db: Session = Depends(get_db)):
    return db.query(models.Student).order_by(models.Student.full_name).all()

@app.post("/api/students", response_model=schemas.StudentOut, status_code=201)
def create_student(payload: schemas.StudentCreate, db: Session = Depends(get_db)):
    if db.query(models.Student).filter_by(email=payload.email).first():
        raise HTTPException(409, "A student with this email already exists")
    student = models.Student(**payload.model_dump())
    db.add(student)
    db.commit()
    db.refresh(student)
    return student

@app.get("/api/companies", response_model=list[schemas.CompanyOut])
def list_companies(db: Session = Depends(get_db)):
    return db.query(models.Company).order_by(models.Company.name).all()

@app.post("/api/companies", response_model=schemas.CompanyOut, status_code=201)
def create_company(payload: schemas.CompanyCreate, db: Session = Depends(get_db)):
    if db.query(models.Company).filter_by(name=payload.name).first():
        raise HTTPException(409, "Company already exists")
    company = models.Company(**payload.model_dump())
    db.add(company)
    db.commit()
    db.refresh(company)
    return company

@app.get("/api/jobs", response_model=list[schemas.JobOut])
def list_jobs(db: Session = Depends(get_db)):
    return db.query(models.Job).order_by(models.Job.id.desc()).all()

@app.post("/api/jobs", response_model=schemas.JobOut, status_code=201)
def create_job(payload: schemas.JobCreate, db: Session = Depends(get_db)):
    if not db.query(models.Company).filter_by(id=payload.company_id).first():
        raise HTTPException(404, "Company not found")
    job = models.Job(**payload.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@app.get("/api/applications", response_model=list[schemas.ApplicationOut])
def list_applications(db: Session = Depends(get_db)):
    return db.query(models.Application).order_by(models.Application.id.desc()).all()

@app.post("/api/applications", response_model=schemas.ApplicationOut, status_code=201)
def create_application(payload: schemas.ApplicationCreate, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter_by(id=payload.student_id).first()
    job = db.query(models.Job).filter_by(id=payload.job_id).first()
    if not student or not job:
        raise HTTPException(404, "Student or job not found")
    if student.cgpa < job.min_cgpa:
        raise HTTPException(400, "Student does not meet the minimum CGPA")
    if db.query(models.Application).filter_by(student_id=student.id, job_id=job.id).first():
        raise HTTPException(409, "Student has already applied for this job")
    application = models.Application(student_id=student.id, job_id=job.id)
    db.add(application)
    db.commit()
    db.refresh(application)
    return application

@app.patch("/api/applications/{application_id}", response_model=schemas.ApplicationOut)
def update_application_status(application_id: int, payload: schemas.ApplicationStatusUpdate,
                              db: Session = Depends(get_db)):
    allowed = {"Applied", "Shortlisted", "Interview", "Selected", "Rejected"}
    if payload.status not in allowed:
        raise HTTPException(400, f"Status must be one of: {', '.join(sorted(allowed))}")
    application = db.query(models.Application).filter_by(id=application_id).first()
    if not application:
        raise HTTPException(404, "Application not found")
    application.status = payload.status
    db.commit()
    db.refresh(application)
    return application

@app.get("/api/analytics/overview")
def analytics_overview(db: Session = Depends(get_db)):
    total_students = db.query(func.count(models.Student.id)).scalar() or 0
    placed_students = db.query(func.count(func.distinct(models.Application.student_id))).join(
        models.Job, models.Application.job_id == models.Job.id
    ).filter(models.Application.status == "Selected").scalar() or 0
    average_package = db.query(func.avg(models.Job.package_lpa)).join(
        models.Application, models.Application.job_id == models.Job.id
    ).filter(models.Application.status == "Selected").scalar()
    highest_package = db.query(func.max(models.Job.package_lpa)).join(
        models.Application, models.Application.job_id == models.Job.id
    ).filter(models.Application.status == "Selected").scalar()
    return {
        "total_students": total_students,
        "placed_students": placed_students,
        "placement_rate": round((placed_students / total_students) * 100, 2) if total_students else 0,
        "average_package_lpa": round(float(average_package), 2) if average_package else 0,
        "highest_package_lpa": float(highest_package) if highest_package else 0,
    }

@app.get("/api/analytics/departments")
def department_analytics(db: Session = Depends(get_db)):
    rows = db.query(
        models.Student.department.label("department"),
        func.count(func.distinct(models.Student.id)).label("total_students"),
        func.count(func.distinct(case(
            (models.Application.status == "Selected", models.Student.id), else_=None
        ))).label("placed_students")
    ).outerjoin(models.Application, models.Application.student_id == models.Student.id
    ).group_by(models.Student.department).order_by(models.Student.department).all()
    return [
        {"department": r.department, "total_students": r.total_students,
         "placed_students": r.placed_students,
         "placement_rate": round(r.placed_students / r.total_students * 100, 2) if r.total_students else 0}
        for r in rows
    ]

@app.get("/api/analytics/status")
def application_status_analytics(db: Session = Depends(get_db)):
    rows = db.query(models.Application.status, func.count(models.Application.id).label("count")
    ).group_by(models.Application.status).all()
    return [{"status": row.status, "count": row.count} for row in rows]
