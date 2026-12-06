from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, EmailStr

class StudentCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    department: str
    graduation_year: int = Field(ge=2020, le=2100)
    cgpa: float = Field(ge=0, le=10)

class StudentOut(StudentCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)

class CompanyCreate(BaseModel):
    name: str
    industry: str | None = None
    website: str | None = None

class CompanyOut(CompanyCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)

class JobCreate(BaseModel):
    company_id: int
    role: str
    min_cgpa: float = Field(ge=0, le=10)
    package_lpa: float = Field(gt=0)
    location: str | None = None

class JobOut(JobCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)

class ApplicationCreate(BaseModel):
    student_id: int
    job_id: int

class ApplicationStatusUpdate(BaseModel):
    status: str

class ApplicationOut(BaseModel):
    id: int
    student_id: int
    job_id: int
    status: str
    applied_at: datetime
    model_config = ConfigDict(from_attributes=True)
