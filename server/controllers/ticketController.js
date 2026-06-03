const Ticket = require('../models/Ticket');
const ActivityLog = require('../models/ActivityLog');

// @desc   Create ticket
// @route  POST /api/tickets
const createTicket = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    const ticket = await Ticket.create({
      userId: req.user._id,
      title,
      description,
      category,
      priority,
    });
    await ActivityLog.create({ userId: req.user._id, action: `Ticket raised: ${title}`, module: 'ticket' });
    const populated = await ticket.populate('userId', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get tickets
// @route  GET /api/tickets
const getTickets = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };
    const tickets = await Ticket.find(filter)
      .populate('userId', 'name email department')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update ticket status (admin)
// @route  PUT /api/tickets/:id
const updateTicket = async (req, res) => {
  try {
    const { status, resolution } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    if (status) ticket.status = status;
    if (resolution) ticket.resolution = resolution;
    if (req.user.role === 'admin') ticket.resolvedBy = req.user._id;

    await ticket.save();
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createTicket, getTickets, updateTicket };
