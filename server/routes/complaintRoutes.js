const express = require("express");
const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getAllComplaints,
  getAssignedComplaints,
  assignComplaint,
  updateComplaintStatus,
  cancelComplaint,
} = require("../controllers/complaintController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/", protect, authorize("user"), upload.single("attachment"), createComplaint);
router.get("/my", protect, authorize("user"), getMyComplaints);
router.get("/assigned", protect, authorize("agent"), getAssignedComplaints);
router.get("/", protect, authorize("admin"), getAllComplaints);
router.get("/:id", protect, getComplaintById);
router.put("/:id/assign", protect, authorize("admin"), assignComplaint);
router.put("/:id/status", protect, authorize("agent", "admin"), updateComplaintStatus);
router.put("/:id/cancel", protect, authorize("user"), cancelComplaint);

module.exports = router;
