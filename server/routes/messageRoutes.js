const express = require("express");
const { getMessagesByComplaint, sendMessage } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:complaintId", protect, getMessagesByComplaint);
router.post("/:complaintId", protect, sendMessage);

module.exports = router;
