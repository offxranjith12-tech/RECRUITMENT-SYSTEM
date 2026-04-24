const Application = require('../models/Application');
const Job = require('../models/Job');

// Submit application
exports.submitApplication = async (req, res) => {
    try {
        const { jobId, name, email, phone, experience, coverLetter } = req.body;
        
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }
        
        const existingApplication = await Application.findOne({
            job: jobId,
            email: email
        });
        
        if (existingApplication) {
            return res.status(400).json({ message: 'You have already applied for this job' });
        }
        
        const application = await Application.create({
            job: jobId,
            applicant: req.user.id,
            name,
            email,
            phone,
            experience,
            coverLetter,
            resume: req.file.filename
        });
        
        res.status(201).json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all applications (Admin)
exports.getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find()
            .populate('job', 'title company location')
            .populate('applicant', 'name email')
            .sort('-appliedAt');
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get applications for a job (Admin/Recruiter)
exports.getJobApplications = async (req, res) => {
    try {
        const applications = await Application.find({ job: req.params.jobId })
            .populate('applicant', 'name email')
            .sort('-appliedAt');
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get my applications (Candidate)
exports.getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ applicant: req.user.id })
            .populate('job', 'title company location type salary')
            .sort('-appliedAt');
        res.json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update application status
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const application = await Application.findById(req.params.id);
        
        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }
        
        application.status = status;
        await application.save();
        
        res.json(application);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};