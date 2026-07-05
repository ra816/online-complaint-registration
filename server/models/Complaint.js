const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      // e.g. "Municipal", "Electricity", "Police", "Water Supply"
      type: String,
      required: [true, "Complaint category is required"],
    },
    title: {
      type: String,
      required: [true, "Complaint title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Complaint description is required"],
    },
    attachment: {
      // Path to an uploaded image/document, relative to /uploads
      type: String,
      default: null,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Pending", "Assigned", "In Progress", "Resolved", "Rejected"],
      default: "Pending",
    },
    assignedAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    resolutionNotes: {
      type: String,
      default: null,
    },
    trackingNumber: {
      type: String,
      unique: true,
    },
  },
  { timestamps: true }
);

// Generate a simple human-friendly tracking number before saving a new complaint.
complaintSchema.pre("validate", function (next) {
  if (!this.trackingNumber) {
    const random = Math.floor(100000 + Math.random() * 900000);
    this.trackingNumber = `CMP-${Date.now().toString().slice(-6)}${random}`;
  }
  next();
});

module.exports = mongoose.model("Complaint", complaintSchema);
