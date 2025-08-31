// backend/routes/student.js
const express = require('express');
const router = express.Router();
const { verifyToken, isStudent } = require('../middleware/authMiddleware');
const {
    getStudentProfile,
    updateStudentProfile,
    getJobPostings,
    applyForJob,
    getApplicationStatus,
    uploadResume,
    upload
} = require('../controllers/studentController');

router.use(verifyToken, isStudent); // All routes in this file are for students
const getEvents = require('../controllers/adminController').getEvents; // Students can view events as well
router.get('/events', getEvents);

router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfile);

router.get('/jobs', getJobPostings);
router.post('/jobs/apply', applyForJob);
router.get('/applications', getApplicationStatus);
router.post('/profile/upload-resume', upload.single('resume'), uploadResume);

module.exports = router;