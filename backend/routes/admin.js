// backend/routes/admin.js
const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const {
    uploadStudentData,
    getAllStudents,
    addJobPosting,
    getJobApplications,
    getPlacementStats,
    getDetailedPlacementStats,
    addEvent,
    getEvents,
    addCompany,
    getAllCompanies,
    upload
} = require('../controllers/adminController');

router.use(verifyToken, isAdmin); // All routes in this file are protected for admins

// Student Management
router.post('/students', upload.single('csvFile'), uploadStudentData);
router.get('/students', getAllStudents);

// Job Management
router.post('/jobs', addJobPosting);
router.get('/jobs/:jobId/applications', getJobApplications);

// Company Management
router.post('/companies', addCompany);
router.get('/companies', getAllCompanies);

// Event Management
router.post('/events', addEvent);
router.get('/events', getEvents);

// Analytics
router.get('/stats', getPlacementStats);
router.get('/detailed-stats', getDetailedPlacementStats);

module.exports = router;