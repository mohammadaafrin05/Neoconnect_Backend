const express = require("express");
const router = express.Router();
const {
  submitCase,
  getAllCases,
  getMyCases,
  getAssignedCases,
  getCaseById,
  assignCase,
  updateStatus,
  addNote,
} = require("../controllers/caseController");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

// Staff submits a case (with optional file attachments)
router.post("/", protect, upload.array("attachments", 5), submitCase);

// Staff views their own submitted cases
router.get("/mine", protect, getMyCases);

// Case manager views their assigned cases
router.get("/assigned", protect, authorize("case_manager", "secretariat", "admin"), getAssignedCases);

// Secretariat/admin views all cases
router.get("/", protect, authorize("secretariat", "admin"), getAllCases);

// Single case detail
router.get("/:id", protect, getCaseById);

// Secretariat assigns a case manager
router.patch("/:id/assign", protect, authorize("secretariat", "admin"), assignCase);

// Update case status
router.patch("/:id/status", protect, authorize("case_manager", "secretariat", "admin"), updateStatus);

// Add internal note
router.post("/:id/notes", protect, authorize("case_manager", "secretariat", "admin"), addNote);

module.exports = router;
