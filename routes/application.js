const express = require('express');
const router = express.Router();
const {
    submitApplication,
    getJobApplications,
    getMyApplications,
    updateApplicationStatus,
    getAllApplications
} = require('../controllers/applicationController');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/submit', protect, upload.single('resume'), submitApplication);
router.get('/my-applications', protect, getMyApplications);
router.get('/all', protect, admin, getAllApplications);
router.get('/job/:jobId', protect, admin, getJobApplications);
router.put('/:id/status', protect, admin, updateApplicationStatus);

module.exports = router;