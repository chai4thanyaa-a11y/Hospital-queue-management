const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Patient = require('../models/Patient');

// Helper to generate token
const generateToken = async (dept, urgency) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const count = await Patient.countDocuments({
        department: dept,
        joinedAt: { $gte: today }
    });

    // Continuous token number: DEPT-001, DEPT-002...
    // Priority is handled in Sorting, not Token Numbering.
    return `${dept.substring(0, 3).toUpperCase()}-${String(count + 1).padStart(3, '0')}`;
};

// @route   POST api/queue/add
// @desc    Add a new patient
// @access  Public
router.post('/add', async (req, res) => {
    const { name, age, department, urgency } = req.body;

    try {
        const token = await generateToken(department, urgency);

        const newPatient = new Patient({
            name,
            age,
            department,
            urgency,
            token
        });

        const patient = await newPatient.save();
        res.json(patient);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/queue/history
// @desc    Get all completed patients (Admin History)
// @access  Protected
router.get('/history', auth, async (req, res) => {
    try {
        const patients = await Patient.find({ status: 'completed' }).sort({ joinedAt: -1 });
        res.json(patients);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/queue/stats
// @desc    Get dashboard stats (Public/Protected)
// @access  Public
router.get('/stats', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 1. Total Patients Today
        const totalPatients = await Patient.countDocuments({
            joinedAt: { $gte: today }
        });

        // 2. Active Departments - Fixed to 13 as requested
        const activeDepts = 13;

        // 3. Average Wait Time - Fixed to 14 mins as requested
        let avgWait = 14;

        // 4. "Active Doctors" - User requested fixed number 18
        const activeDoctors = 18;

        res.json({
            totalPatients,
            activeDoctors,
            avgWait,
            activeDepts
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/queue
// @desc    Get ALL queues (for Admin sidebar stats)
// @access  Protected
router.get('/', auth, async (req, res) => {
    try {
        const patients = await Patient.find({ status: { $ne: 'completed_archived' } });
        res.json(patients);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/queue/:dept
// @desc    Get queue for a department
// @access  Public (or Protected, depending on requirement. Open for now)
router.get('/:dept', async (req, res) => {
    try {
        // Fetch waiting/serving patients only usually? Or all?
        // Let's fetch all active ones (waiting, serving).
        // For admin stats we might need completed too, but let's stick to active for now.
        const patients = await Patient.find({
            department: req.params.dept,
            status: { $ne: 'completed_archived' } // Keep completed visible for a bit?
        }).sort({ urgency: 1, age: -1, joinedAt: 1 }); // Critical > Stable, then Older > Younger, then FIFO

        // Let's return them all and let frontend sort? 
        // Or implement the sort logic here:
        // Critical > Stable. Age Descending.

        // Just return raw list for now to match current frontend logic
        res.json(patients);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST api/queue/my-history
// @desc    Get specific patients by ID (Patient My History)
// @access  Public
router.post('/my-history', async (req, res) => {
    const { ids } = req.body;
    try {
        if (!ids || !Array.isArray(ids)) {
            return res.json([]);
        }
        const patients = await Patient.find({ _id: { $in: ids } }).sort({ joinedAt: -1 });
        res.json(patients);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// @route   PATCH api/queue/update/:id
// @desc    Update patient status (serving, completed)
// @access  Protected (Staff only)
router.patch('/update/:id', auth, async (req, res) => {
    const { status } = req.body;

    try {
        let patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ msg: 'Patient not found' });

        patient.status = status;
        if (status === 'completed') {
            patient.completedAt = Date.now();
        }
        await patient.save();

        res.json(patient);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/queue/reset
// @desc    Reset the entire queue (Admin only)
// @access  Protected (Admin only)
router.delete('/reset', auth, async (req, res) => {
    try {
        await Patient.deleteMany({});
        res.json({ msg: 'Queue reset successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/queue/:id
// @desc    Remove patient
// @access  Protected (Staff only)
router.delete('/:id', auth, async (req, res) => {
    try {
        let patient = await Patient.findById(req.params.id);
        if (!patient) return res.status(404).json({ msg: 'Patient not found' });

        await Patient.findByIdAndRemove(req.params.id);
        res.json({ msg: 'Patient removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});



module.exports = router;
