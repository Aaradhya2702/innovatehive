const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

// @desc   Get tasks (admin gets all, intern gets own)
// @route  GET /api/tasks
const getTasks = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { assignedTo: req.user._id };
    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email department')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Create task (admin only)
// @route  POST /api/tasks
const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, deadline, priority, category } = req.body;
    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedBy: req.user._id,
      deadline,
      priority,
      category,
    });
    await ActivityLog.create({ userId: req.user._id, action: `Task created: ${title}`, module: 'task', meta: { taskId: task._id } });
    const populated = await task.populate('assignedTo', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update task progress/status
// @route  PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Intern can only update their own tasks' progress/notes
    if (req.user.role === 'intern') {
      if (task.assignedTo.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      const { progress, notes } = req.body;
      if (progress !== undefined) task.progress = progress;
      if (notes !== undefined) task.notes = notes;
    } else {
      // Admin can update everything
      const { title, description, assignedTo, deadline, priority, category, status, progress } = req.body;
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (assignedTo) task.assignedTo = assignedTo;
      if (deadline) task.deadline = deadline;
      if (priority) task.priority = priority;
      if (category) task.category = category;
      if (status) task.status = status;
      if (progress !== undefined) task.progress = progress;
    }

    await task.save();
    await ActivityLog.create({ userId: req.user._id, action: `Task updated: ${task.title}`, module: 'task' });
    const populated = await task.populate('assignedTo', 'name email');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete task (admin only)
// @route  DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
