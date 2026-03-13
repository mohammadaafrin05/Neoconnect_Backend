const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    authorName: String, // Cached so deleted users don't break history
    content: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const caseSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      unique: true,
      required: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      // Can be null for anonymous submissions
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    category: {
      type: String,
      enum: ["Safety", "Policy", "Facilities", "HR", "Other"],
      required: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true,
    },
    description: {
      type: String,
      required: true,
      minlength: 10,
    },
    attachments: [
      {
        filename: String,
        originalName: String,
        mimetype: String,
        path: String,
      },
    ],
    status: {
      type: String,
      enum: ["New", "Assigned", "In Progress", "Pending", "Resolved", "Escalated"],
      default: "New",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    assignedAt: {
      type: Date,
    },
    resolvedAt: {
      type: Date,
    },
    // For the 7-day escalation rule — tracks last meaningful action
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
    escalationReminderSent: {
      type: Boolean,
      default: false,
    },
    notes: [noteSchema],
  },
  { timestamps: true }
);

// Auto-update lastActivityAt when notes are pushed or status changes
caseSchema.pre("save", function (next) {
  if (this.isModified("notes") || this.isModified("status")) {
    this.lastActivityAt = new Date();
  }
  next();
});

module.exports = mongoose.model("Case", caseSchema);
