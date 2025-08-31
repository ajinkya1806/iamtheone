-- ======================================
-- TNP Portal Database Schema (MySQL Safe Setup)
-- ======================================

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS tnp_portal;
USE tnp_portal;

-- =========================
-- Users table for auth
-- =========================
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
    email VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =========================
-- Students table
-- =========================
CREATE TABLE IF NOT EXISTS students (
    student_id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    branch VARCHAR(50),
    cgpa DECIMAL(3,2),
    skills TEXT,
    resume_path VARCHAR(255),
    phone VARCHAR(15),
    address TEXT,
    graduation_year INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- Companies table
-- =========================
CREATE TABLE IF NOT EXISTS companies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    website VARCHAR(255),
    contact_person VARCHAR(100),
    contact_email VARCHAR(100),
    contact_phone VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =========================
-- Job postings table
-- =========================
CREATE TABLE IF NOT EXISTS job_postings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    company_id INT NOT NULL,
    job_role VARCHAR(100) NOT NULL,
    package VARCHAR(50),
    eligibility_criteria TEXT,
    job_description TEXT,
    requirements TEXT,
    deadline DATE,
    location VARCHAR(100),
    job_type ENUM('Full-time', 'Part-time', 'Internship') DEFAULT 'Full-time',
    status ENUM('Active', 'Closed', 'Draft') DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- =========================
-- Job applications table
-- =========================
CREATE TABLE IF NOT EXISTS job_applications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    job_posting_id INT NOT NULL,
    status ENUM('Applied', 'Shortlisted', 'Interviewed', 'Selected', 'Rejected') DEFAULT 'Applied',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
    FOREIGN KEY (job_posting_id) REFERENCES job_postings(id) ON DELETE CASCADE,
    UNIQUE KEY unique_application (student_id, job_posting_id)
);

-- =========================
-- Events table
-- =========================
CREATE TABLE IF NOT EXISTS events (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date DATETIME NOT NULL,
    location VARCHAR(100),
    type ENUM('PPT', 'Interview', 'Test', 'Workshop', 'Seminar') DEFAULT 'PPT',
    created_by INT,
    status ENUM('Scheduled', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- =========================
-- Default Users (safe)
-- =========================
-- Admin user (password: admin123)
INSERT INTO users (username, password, role, email)
VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'admin@tnp.com')
ON DUPLICATE KEY UPDATE email=VALUES(email);

-- Student user (password: student123)
INSERT INTO users (username, password, role, email)
VALUES ('student', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'student@tnp.com')
ON DUPLICATE KEY UPDATE email=VALUES(email);

-- Student profile linked to actual user.id
INSERT INTO students (student_id, name, branch, cgpa, skills)
SELECT id, 'John Doe', 'Computer Science', 8.5, 'JavaScript, React, Node.js, Python'
FROM users WHERE username='student'
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- =========================
-- Sample Data
-- =========================
-- Company
INSERT INTO companies (name, description, website)
VALUES ('TechCorp', 'Leading technology company specializing in software development', 'https://techcorp.com')
ON DUPLICATE KEY UPDATE website=VALUES(website);

-- Job Posting
INSERT INTO job_postings (company_id, job_role, package, eligibility_criteria, deadline)
VALUES (1, 'Software Developer', '8-12 LPA', 'CGPA >= 7.5, Knowledge of JavaScript/React', '2024-12-31')
ON DUPLICATE KEY UPDATE job_role=VALUES(job_role);

-- =========================
-- Indexes (MySQL Safe Recreate)
-- =========================

-- Drop old indexes safely
DROP INDEX IF EXISTS idx_users_username ON users;
DROP INDEX IF EXISTS idx_users_role ON users;
DROP INDEX IF EXISTS idx_students_branch ON students;
DROP INDEX IF EXISTS idx_job_postings_company ON job_postings;
DROP INDEX IF EXISTS idx_job_applications_student ON job_applications;
DROP INDEX IF EXISTS idx_job_applications_job ON job_applications;
DROP INDEX IF EXISTS idx_events_date ON events;
DROP INDEX IF EXISTS idx_events_type ON events;

-- Recreate indexes
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_branch ON students(branch);
CREATE INDEX idx_job_postings_company ON job_postings(company_id);
CREATE INDEX idx_job_applications_student ON job_applications(student_id);
CREATE INDEX idx_job_applications_job ON job_applications(job_posting_id);
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_type ON events(type);