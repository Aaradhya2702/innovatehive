const Leave = require('../models/Leave');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// @desc   Apply for leave
// @route  POST /api/leaves
const applyLeave = async (req, res) => {
  try {
    const { leaveType, fromDate, toDate, reason } = req.body;

    const leave = await Leave.create({
      userId: req.user._id,
      leaveType,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate),
      reason,
    });

    await ActivityLog.create({ userId: req.user._id, action: 'Leave application submitted', module: 'leave' });
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get leaves
// @route  GET /api/leaves
const getLeaves = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const leaves = await Leave.find(filter)
      .populate('userId', 'name email department leaveBalance')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Review leave (admin approve/reject)
// @route  PUT /api/leaves/:id
const reviewLeave = async (req, res) => {
  try {
    const { status, reviewNote } = req.body;
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    const prevStatus = leave.status;
    leave.status = status;
    leave.reviewedBy = req.user._id;
    if (reviewNote) leave.reviewNote = reviewNote;
    await leave.save();

    // Deduct leave balance if approved
    if (status === 'approved' && prevStatus !== 'approved') {
      await User.findByIdAndUpdate(leave.userId, {
        $inc: { leaveBalance: -leave.totalDays },
      });
    }
    // Restore if rejection after approval
    if (status === 'rejected' && prevStatus === 'approved') {
      await User.findByIdAndUpdate(leave.userId, {
        $inc: { leaveBalance: leave.totalDays },
      });
    }

    await ActivityLog.create({ userId: req.user._id, action: `Leave ${status}`, module: 'leave' });
    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { applyLeave, getLeaves, reviewLeave };
