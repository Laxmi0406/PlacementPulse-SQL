USE placementpulse;

-- 1. Count students in each department.
SELECT department, COUNT(*) AS total_students
FROM students
GROUP BY department
ORDER BY total_students DESC;

-- 2. Find students with CGPA above the college average.
SELECT full_name, department, cgpa
FROM students
WHERE cgpa > (SELECT AVG(cgpa) FROM students)
ORDER BY cgpa DESC;

-- 3. Join students, applications, jobs and companies.
SELECT s.full_name, c.name AS company, j.role, j.package_lpa, a.status
FROM applications a
INNER JOIN students s ON s.id = a.student_id
INNER JOIN jobs j ON j.id = a.job_id
INNER JOIN companies c ON c.id = j.company_id
ORDER BY a.applied_at DESC;

-- 4. Department-wise selected students (JOIN + conditional aggregation).
SELECT s.department,
       COUNT(DISTINCT s.id) AS total_students,
       COUNT(DISTINCT CASE WHEN a.status = 'Selected' THEN s.id END) AS placed_students
FROM students s
LEFT JOIN applications a ON a.student_id = s.id
GROUP BY s.department
HAVING COUNT(DISTINCT s.id) > 0;

-- 5. Rank job packages within each company (window function).
SELECT c.name AS company, j.role, j.package_lpa,
       DENSE_RANK() OVER (PARTITION BY c.id ORDER BY j.package_lpa DESC) AS package_rank
FROM jobs j
INNER JOIN companies c ON c.id = j.company_id;

-- 6. Find companies with more than one job opening.
SELECT c.name, COUNT(j.id) AS job_count
FROM companies c
INNER JOIN jobs j ON j.company_id = c.id
GROUP BY c.id, c.name
HAVING COUNT(j.id) > 1;
