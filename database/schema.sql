CREATE DATABASE IF NOT EXISTS placementpulse;
USE placementpulse;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  department VARCHAR(80) NOT NULL,
  graduation_year INT NOT NULL,
  cgpa DECIMAL(4,2) NOT NULL,
  INDEX idx_students_department (department)
);

CREATE TABLE IF NOT EXISTS companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  industry VARCHAR(100),
  website VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  role VARCHAR(150) NOT NULL,
  min_cgpa DECIMAL(4,2) NOT NULL DEFAULT 0,
  package_lpa DECIMAL(8,2) NOT NULL,
  location VARCHAR(100),
  CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  job_id INT NOT NULL,
  status ENUM('Applied','Shortlisted','Interview','Selected','Rejected') NOT NULL DEFAULT 'Applied',
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT uq_student_job UNIQUE (student_id, job_id),
  INDEX idx_app_status (status)
);

CREATE OR REPLACE VIEW placement_summary AS
SELECT s.department,
       COUNT(DISTINCT s.id) AS total_students,
       COUNT(DISTINCT CASE WHEN a.status = 'Selected' THEN s.id END) AS placed_students
FROM students s
LEFT JOIN applications a ON a.student_id = s.id
GROUP BY s.department;
