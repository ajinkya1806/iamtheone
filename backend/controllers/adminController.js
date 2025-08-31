// backend/controllers/adminController.js
const pool = require('../db');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage: storage });

// Student Data Management
const uploadStudentData = async (req, res) => {
    // This example handles single entry. For CSV, you'd use a parser.
    const { id, name, branch, cgpa, skills } = req.body;
    try {
        await pool.execute('UPDATE students SET name=?, branch=?, cgpa=?, skills=? WHERE student_id=?', [name, branch, cgpa, skills, id]);
        res.status(200).json({ message: 'Student data updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update student data.', error: error.message });
    }
};

const getAllStudents = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT s.*, u.username FROM students s JOIN users u ON s.student_id = u.id');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch students.', error: error.message });
    }
};

// Job Posting Management
const addJobPosting = async (req, res) => {
    const { company_id, job_role, package, eligibility_criteria, deadline } = req.body;
    try {
        await pool.execute('INSERT INTO job_postings (company_id, job_role, package, eligibility_criteria, deadline) VALUES (?, ?, ?, ?, ?)', [company_id, job_role, package, eligibility_criteria, deadline]);
        res.status(201).json({ message: 'Job posting added successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to add job posting.', error: error.message });
    }
};

const getJobApplications = async (req, res) => {
    const { jobId } = req.params;
    try {
        const [rows] = await pool.execute(`
            SELECT ja.*, u.username, s.name, s.branch
            FROM job_applications ja
            JOIN users u ON ja.student_id = u.id
            JOIN students s ON ja.student_id = s.student_id
            WHERE ja.job_posting_id = ?`, [jobId]);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch applications.', error: error.message });
    }
};

// Analytics (example)
const getPlacementStats = async (req, res) => {
    try {
        const [totalStudents] = await pool.execute('SELECT COUNT(*) AS count FROM students');
        // This is a simplified query. A real-world query would check 'placed' status.
        const [placedStudents] = await pool.execute('SELECT COUNT(DISTINCT student_id) AS count FROM job_applications WHERE status = "Shortlisted"');
        res.status(200).json({
            totalStudents: totalStudents[0].count,
            placedStudents: placedStudents[0].count,
            // You can add more stats like average package
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch stats.', error: error.message });
    }
};

const getDetailedPlacementStats = async (req, res) => {
    try {
        const [totalStudents] = await pool.execute('SELECT COUNT(*) AS total FROM users WHERE role="student"');
        const [placedStudents] = await pool.execute(`
            SELECT COUNT(DISTINCT ja.student_id) as placed
            FROM job_applications ja
            WHERE ja.status = 'Shortlisted'
        `);
        const [avgPackage] = await pool.execute(`
            SELECT AVG(CAST(SUBSTRING_INDEX(package, 'LPA', 1) AS UNSIGNED)) as avg_package
            FROM job_postings
        `);

        res.status(200).json({
            totalStudents: totalStudents[0].total,
            placedStudents: placedStudents[0].placed,
            averagePackage: avgPackage[0].avg_package || 0
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch detailed stats.', error: error.message });
    }
};

const addEvent = async (req, res) => {
    const { title, description, event_date, location, type } = req.body;
    const adminId = req.user.id;
    try {
        await pool.execute('INSERT INTO events (title, description, event_date, location, type, created_by) VALUES (?, ?, ?, ?, ?, ?)', [title, description, event_date, location, type, adminId]);
        res.status(201).json({ message: 'Event added successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to add event.', error: error.message });
    }
};

const getEvents = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM events ORDER BY event_date DESC');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch events.', error: error.message });
    }
};

const addCompany = async (req, res) => {
    const { name, description } = req.body;
    try {
        await pool.execute('INSERT INTO companies (name, description) VALUES (?, ?)', [name, description]);
        res.status(201).json({ message: 'Company added successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to add company.', error: error.message });
    }
};

const getAllCompanies = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM companies');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch companies.', error: error.message });
    }
};

module.exports = {
    uploadStudentData,
    getAllStudents,
    addJobPosting,
    getJobApplications,
    getPlacementStats,
    upload,
    getDetailedPlacementStats,
    addEvent,
    getEvents,
    addCompany,
    getAllCompanies
};