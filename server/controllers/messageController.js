const Message = require("../models/Message");
const Complaint = require("../models/Complaint");

// Helper: verify the requesting user is allowed to view/post messages on a complaint.
const canAccessComplaint = (complaint, user) => {
  const isOwner = complaint.user.toString() === user._id.toString();
  const isAssignedAgent = complaint.assignedAgent && complaint.assignedAgent.toString() === user._id.toString();
  const isAdmin = user.role === "admin";
  return isOwner || isAssignedAgent || isAdmin;
};

// @desc    Get all messages for a complaint (chat history)
// @route   GET /api/messages/:complaintId
// @access  Private
const getMessagesByComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    if (!canAccessComplaint(complaint, req.user)) {
      return res.status(403).json({ message: "You do not have access to this conversation" });
    }

    const messages = await Message.find({ complaint: req.params.complaintId })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

// @desc    Send a message on a complaint's chat thread
// @route   POST /api/messages/:complaintId
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const complaint = await Complaint.findById(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    if (!canAccessComplaint(complaint, req.user)) {
      return res.status(403).json({ message: "You do not have access to this conversation" });
    }

    const message = await Message.create({
      complaint: complaint._id,
      sender: req.user._id,
      senderRole: req.user.role,
      text: text.trim(),
    });

    const populated = await message.populate("sender", "name role");
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

module.exports = { getMessagesByComplaint, sendMessage };
