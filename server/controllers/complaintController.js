const Complaint = require("../models/Complaint");
const User = require("../models/User");

// @desc    Lodge a new complaint
// @route   POST /api/complaints
// @access  Private/User
const createComplaint = async (req, res, next) => {
  try {
    const { category, title, description, priority } = req.body;

    if (!category || !title || !description) {
      return res.status(400).json({ message: "Category, title, and description are required" });
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      category,
      title,
      description,
      priority,
      attachment: req.file ? `/uploads/${req.file.filename}` : null,
    });

    res.status(201).json(complaint);
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints lodged by the logged-in user
// @route   GET /api/complaints/my
// @access  Private/User
const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .populate("assignedAgent", "name email department")
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single complaint by id (owner, assigned agent, or admin)
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("user", "name email phone address")
      .populate("assignedAgent", "name email department");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const isOwner = complaint.user._id.toString() === req.user._id.toString();
    const isAssignedAgent =
      complaint.assignedAgent && complaint.assignedAgent._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAssignedAgent && !isAdmin) {
      return res.status(403).json({ message: "You do not have access to this complaint" });
    }

    res.json(complaint);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints in the system
// @route   GET /api/complaints
// @access  Private/Admin
const getAllComplaints = async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;

    const complaints = await Complaint.find(filter)
      .populate("user", "name email")
      .populate("assignedAgent", "name email department")
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

// @desc    Get complaints assigned to the logged-in agent
// @route   GET /api/complaints/assigned
// @access  Private/Agent
const getAssignedComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ assignedAgent: req.user._id })
      .populate("user", "name email phone address")
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

// @desc    Assign a complaint to an agent
// @route   PUT /api/complaints/:id/assign
// @access  Private/Admin
const assignComplaint = async (req, res, next) => {
  try {
    const { agentId } = req.body;

    const agent = await User.findOne({ _id: agentId, role: "agent", isApproved: true });
    if (!agent) {
      return res.status(404).json({ message: "Approved agent not found" });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.assignedAgent = agent._id;
    complaint.status = "Assigned";
    await complaint.save();

    res.json({ message: "Complaint assigned successfully", complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status / resolution notes
// @route   PUT /api/complaints/:id/status
// @access  Private/Agent (assigned) or Admin
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, resolutionNotes } = req.body;
    const validStatuses = ["Pending", "Assigned", "In Progress", "Resolved", "Rejected"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const isAssignedAgent =
      complaint.assignedAgent && complaint.assignedAgent.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isAssignedAgent && !isAdmin) {
      return res.status(403).json({ message: "You are not permitted to update this complaint" });
    }

    if (status) complaint.status = status;
    if (resolutionNotes !== undefined) complaint.resolutionNotes = resolutionNotes;

    await complaint.save();
    res.json({ message: "Complaint updated", complaint });
  } catch (error) {
    next(error);
  }
};

// @desc    User cancels/reopens their own complaint
// @route   PUT /api/complaints/:id/cancel
// @access  Private/User
const cancelComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    if (complaint.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only cancel your own complaints" });
    }
    complaint.status = "Rejected";
    await complaint.save();
    res.json({ message: "Complaint cancelled", complaint });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getAllComplaints,
  getAssignedComplaints,
  assignComplaint,
  updateComplaintStatus,
  cancelComplaint,
};
