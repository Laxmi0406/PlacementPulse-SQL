USE placementpulse;

INSERT IGNORE INTO students (full_name, email, department, graduation_year, cgpa) VALUES
('Aarav Sharma','aarav@example.com','Computer Engineering',2027,8.70),
('Mira Patel','mira@example.com','ENTC',2027,9.10),
('Rohan Desai','rohan@example.com','Computer Engineering',2027,7.80),
('Anaya Kulkarni','anaya@example.com','IT',2027,8.40),
('Kabir Singh','kabir@example.com','ENTC',2027,7.20);

INSERT IGNORE INTO companies (name, industry, website) VALUES
('TechNova','Software','https://example.com'),
('DataBridge','Analytics','https://example.org'),
('CloudWorks','Cloud Computing','https://example.net');

INSERT INTO jobs (company_id, role, min_cgpa, package_lpa, location)
SELECT id, 'Software Engineer', 7.00, 8.50, 'Pune' FROM companies WHERE name='TechNova'
AND NOT EXISTS (SELECT 1 FROM jobs WHERE role='Software Engineer' AND company_id=companies.id);

INSERT INTO jobs (company_id, role, min_cgpa, package_lpa, location)
SELECT id, 'Data Analyst', 7.50, 7.00, 'Mumbai' FROM companies WHERE name='DataBridge'
AND NOT EXISTS (SELECT 1 FROM jobs WHERE role='Data Analyst' AND company_id=companies.id);

INSERT IGNORE INTO applications (student_id, job_id, status)
SELECT s.id, j.id, 'Selected' FROM students s JOIN jobs j ON j.role='Software Engineer'
WHERE s.email='aarav@example.com';

INSERT IGNORE INTO applications (student_id, job_id, status)
SELECT s.id, j.id, 'Interview' FROM students s JOIN jobs j ON j.role='Data Analyst'
WHERE s.email='mira@example.com';

INSERT IGNORE INTO applications (student_id, job_id, status)
SELECT s.id, j.id, 'Applied' FROM students s JOIN jobs j ON j.role='Software Engineer'
WHERE s.email='rohan@example.com';
