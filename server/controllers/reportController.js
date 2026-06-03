const Report = require('../models/Report');
const ActivityLog = require('../models/ActivityLog');

const getTodayDate = () => new Date().toISOString().split('T')[0];

// @desc   Submit daily report
// @route  POST /api/reports
const createReport = async (req, res) => {
  try {
    const { completed, workingOn, blockers, planTomorrow, mood } = req.body;
    const today = getTodayDate();

    // Check if already submitted today
    const existing = await Report.findOne({ userId: req.user._id, date: today });
    if (existing) {
      return res.status(400).json({ message: 'Report already submitted for today' });
    }

    const report = await Report.create({
      userId: req.user._id,
      date: today,
      completed,
      workingOn,
      blockers,
      planTomorrow,
      mood,
    });

    await ActivityLog.create({ userId: req.user._id, action: 'Daily report submitted', module: 'report' });
    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get reports
// @route  GET /api/reports
const getReports = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const reports = await Report.find(filter)
      .populate('userId', 'name email department')
      .sort({ date: -1 })
      .limit(30);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get today's report for current user
// @route  GET /api/reports/today
const getTodayReport = async (req, res) => {
  try {
    const today = getTodayDate();
    const report = await Report.findOne({ userId: req.user._id, date: today });
    res.json(report || null);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReport, getReports, getTodayReport };
