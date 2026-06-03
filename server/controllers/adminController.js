const User = require('../models/User');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');
const Ticket = require('../models/Ticket');
const Leave = require('../models/Leave');
const ActivityLog = require('../models/ActivityLog');

// @desc   Get admin dashboard stats
// @route  GET /api/admin/stats
const getStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [
      totalEmployees,
      activeEmployees,
      totalTasks,
      completedTasks,
      pendingTickets,
      pendingLeaves,
      todayAttendance,
    ] = await Promise.all([
      User.countDocuments({ role: 'intern' }),
      User.countDocuments({ status: 'working' }),
      Task.countDocuments(),
      Task.countDocuments({ status: 'completed' }),
      Ticket.countDocuments({ status: 'open' }),
      Leave.countDocuments({ status: 'pending' }),
      Attendance.countDocuments({ date: today }),
    ]);

    res.json({
      totalEmployees,
      activeEmployees,
      totalTasks,
      completedTasks,
      pendingTickets,
      pendingLeaves,
      todayAttendance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get all employees
// @route  GET /api/admin/employees
const getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: 'intern' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get recent activity logs
// @route  GET /api/admin/activity
const getActivity = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update employee
// @route  PUT /api/admin/employees/:id
const updateEmployee = async (req, res) => {
  try {
    const { name, department, position, leaveBalance, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, department, position, leaveBalance, role },
      { new: true, select: '-password' }
    );
    if (!user) return res.status(404).json({ message: 'Employee not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStats, getEmployees, getActivity, updateEmployee };
