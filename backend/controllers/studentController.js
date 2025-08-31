// backend/controllers/studentController.js
const pool = require('../db');
const multer = require('multer');
const path = require('path');

// Configure multer for resume uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads', 'resumes'));
    },
    filename: (req, file, cb) => {
        // Filename format: student_id-timestamp.ext
        cb(null, `${req.user.id}-${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage: storage });

// Profile Management
const getStudentProfile = async (req, res) => {
    const studentId = req.user.id;
    try {
        const [rows] = await pool.execute('SELECT * FROM students WHERE student_id = ?', [studentId]);
        res.status(200).json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch profile.', error: error.message });
    }
};

const updateStudentProfile = async (req, res) => {
    const studentId = req.user.id;
    const { name, branch, cgpa, skills } = req.body;
    try {
        await pool.execute('UPDATE students SET name=?, branch=?, cgpa=?, skills=? WHERE student_id=?', [name, branch, cgpa, skills, studentId]);
        res.status(200).json({ message: 'Profile updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to update profile.', error: error.message });
    }
};

// Job Applications
const getJobPostings = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT jp.*, c.name as company_name FROM job_postings jp JOIN companies c ON jp.company_id = c.id');
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch job postings.', error: error.message });
    }
};

const applyForJob = async (req, res) => {
    const studentId = req.user.id;
    const { jobId } = req.body;
    try {
        await pool.execute('INSERT INTO job_applications (student_id, job_posting_id) VALUES (?, ?)', [studentId, jobId]);
        res.status(201).json({ message: 'Applied for job successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to apply for job.', error: error.message });
    }
};

const getApplicationStatus = async (req, res) => {
    const studentId = req.user.id;
    try {
        const [rows] = await pool.execute(`
            SELECT ja.status, jp.job_role, c.name as company_name
            FROM job_applications ja
            JOIN job_postings jp ON ja.job_posting_id = jp.id
            JOIN companies c ON jp.company_id = c.id
            WHERE ja.student_id = ?`, [studentId]);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch application status.', error: error.message });
    }
};

const uploadResume = async (req, res) => {
    const studentId = req.user.id;
    const resumePath = req.file.path; // Multer saves the file path to req.file.path
    try {
        await pool.execute('UPDATE students SET resume_path = ? WHERE student_id = ?', [resumePath, studentId]);
        res.status(200).json({ message: 'Resume uploaded successfully.', resumePath });
    } catch (error) {
        res.status(500).json({ message: 'Failed to upload resume.', error: error.message });
    }
};

module.exports = {
    getStudentProfile,
    updateStudentProfile,
    getJobPostings,
    applyForJob,
    getApplicationStatus,
    uploadResume,
    upload
};