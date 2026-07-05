const User = require("../models/User");

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: "user" }).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all agents (admin only)
// @route   GET /api/users/agents
// @access  Private/Admin
const getAllAgents = async (req, res, next) => {
  try {
    const agents = await User.find({ role: "agent" }).sort({ createdAt: -1 });
    res.json(agents);
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a pending agent account
// @route   PUT /api/users/agents/:id/approve
// @access  Private/Admin
const setAgentApproval = async (req, res, next) => {
  try {
    const { isApproved } = req.body;
    const agent = await User.findOne({ _id: req.params.id, role: "agent" });

    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    agent.isApproved = Boolean(isApproved);
    await agent.save();

    res.json({ message: "Agent status updated", agent });
  } catch (error) {
    next(error);
  }
};

// @desc    Update the logged-in user's own profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, department } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = name ?? user.name;
    user.phone = phone ?? user.phone;
    user.address = address ?? user.address;
    if (user.role === "agent") {
      user.department = department ?? user.department;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      address: updatedUser.address,
      department: updatedUser.department,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user or agent account (admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "admin") {
      return res.status(400).json({ message: "Admin accounts cannot be deleted here" });
    }
    await user.deleteOne();
    res.json({ message: "Account removed" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getAllAgents,
  setAgentApproval,
  updateProfile,
  deleteUser,
};
