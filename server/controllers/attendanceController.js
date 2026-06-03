const Attendance = require('../models/Attendance');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

const getTodayDate = () => new Date().toISOString().split('T')[0];

// @desc   Check-in
// @route  POST /api/attendance/checkin
const checkIn = async (req, res) => {
  try {
    const today = getTodayDate();
    const existing = await Attendance.findOne({ userId: req.user._id, date: today });

    if (existing && existing.checkIn) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const record = existing
      ? await Attendance.findByIdAndUpdate(existing._id, { checkIn: new Date() }, { new: true })
      : await Attendance.create({ userId: req.user._id, date: today, checkIn: new Date() });

    // Update user status to 'working'
    await User.findByIdAndUpdate(req.user._id, { status: 'working' });
    await ActivityLog.create({ userId: req.user._id, action: 'Checked in', module: 'attendance' });

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Check-out
// @route  POST /api/attendance/checkout
const checkOut = async (req, res) => {
  try {
    const today = getTodayDate();
    const record = await Attendance.findOne({ userId: req.user._id, date: today });

    if (!record || !record.checkIn) {
      return res.status(400).json({ message: 'Please check in first' });
    }
    if (record.checkOut) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    const checkOutTime = new Date();
    const totalHours = parseFloat(
      ((checkOutTime - record.checkIn) / (1000 * 60 * 60)).toFixed(2)
    );

    record.checkOut = checkOutTime;
    record.totalHours = totalHours;
    record.status = totalHours >= 4 ? 'present' : 'half_day';
    await record.save();

    await User.findByIdAndUpdate(req.user._id, { status: 'offline' });
    await ActivityLog.create({ userId: req.user._id, action: `Checked out after ${totalHours}h`, module: 'attendance' });

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get attendance (admin gets all, intern gets own)
// @route  GET /api/attendance
const getAttendance = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const records = await Attendance.find(filter)
      .populate('userId', 'name email department')
      .sort({ date: -1 })
      .limit(60);
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get today's attendance record for current user
// @route  GET /api/attendance/today
const getTodayAttendance = async (req, res) => {
  try {
    const today = getTodayDate();
    const record = await Attendance.findOne({ userId: req.user._id, date: today });
    res.json(record || null);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { checkIn, checkOut, getAttendance, getTodayAttendance };
