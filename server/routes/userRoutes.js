const express = require("express");
const {
  getAllUsers,
  getAllAgents,
  setAgentApproval,
  updateProfile,
  deleteUser,
} = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.put("/profile", protect, updateProfile);

router.get("/", protect, authorize("admin"), getAllUsers);
router.get("/agents", protect, authorize("admin"), getAllAgents);
router.put("/agents/:id/approve", protect, authorize("admin"), setAgentApproval);
router.delete("/:id", protect, authorize("admin"), deleteUser);

module.exports = router;
