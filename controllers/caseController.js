const Case = require("../models/Case");
const { generateTrackingId } = require("../utils/trackingId");

// POST /api/cases — Submit a new complaint
const submitCase = async (req, res) => {
  try {
    const { category, department, location, severity, description, isAnonymous } = req.body;

    const trackingId = await generateTrackingId();

    // Handle uploaded attachments if any
    const attachments = (req.files || []).map((f) => ({
      filename: f.filename,
      originalName: f.originalname,
      mimetype: f.mimetype,
      path: f.path,
    }));

    const newCase = await Case.create({
      trackingId,
      submittedBy: isAnonymous === "true" || isAnonymous === true ? null : req.user._id,
      isAnonymous: isAnonymous === "true" || isAnonymous === true,
      category,
      department,
      location,
      severity,
      description,
      attachments,
    });

    res.status(201).json({ trackingId: newCase.trackingId, case: newCase });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cases — All cases (secretariat/admin only)
const getAllCases = async (req, res) => {
  try {
    const { status, category, department, severity } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (department) filter.department = department;
    if (severity) filter.severity = severity;

    const cases = await Case.find(filter)
      .populate("submittedBy", "name email department")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.json(cases);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cases/mine — Cases submitted by the logged-in staff member
const getMyCases = async (req, res) => {
  try {
    const cases = await Case.find({ submittedBy: req.user._id })
      .sort({ createdAt: -1 })
      .select("-notes"); // Staff don't see internal notes

    res.json(cases);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cases/assigned — Cases assigned to logged-in case manager
const getAssignedCases = async (req, res) => {
  try {
    const cases = await Case.find({ assignedTo: req.user._id })
      .populate("submittedBy", "name email department")
      .sort({ createdAt: -1 });

    res.json(cases);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/cases/:id — Single case detail
const getCaseById = async (req, res) => {
  try {
    const c = await Case.findById(req.params.id)
      .populate("submittedBy", "name email department")
      .populate("assignedTo", "name email")
      .populate("notes.author", "name");

    if (!c) return res.status(404).json({ message: "Case not found" });

    // Staff can only see their own cases
    if (
      req.user.role === "staff" &&
      c.submittedBy?._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/cases/:id/assign — Assign to a case manager (secretariat/admin)
const assignCase = async (req, res) => {
  try {
    const { caseManagerId } = req.body;

    const c = await Case.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: caseManagerId,
        assignedAt: new Date(),
        status: "Assigned",
        lastActivityAt: new Date(),
        escalationReminderSent: false, // reset when reassigned
      },
      { new: true }
    ).populate("assignedTo", "name email");

    if (!c) return res.status(404).json({ message: "Case not found" });

    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/cases/:id/status — Update status (case manager/secretariat/admin)
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["New", "Assigned", "In Progress", "Pending", "Resolved", "Escalated"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const update = { status, lastActivityAt: new Date() };
    if (status === "Resolved") update.resolvedAt = new Date();

    const c = await Case.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!c) return res.status(404).json({ message: "Case not found" });

    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/cases/:id/notes — Add an internal note
const addNote = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ message: "Note content cannot be empty" });
    }

    const c = await Case.findById(req.params.id);
    if (!c) return res.status(404).json({ message: "Case not found" });

    c.notes.push({
      author: req.user._id,
      authorName: req.user.name,
      content: content.trim(),
    });

    await c.save();
    res.json(c);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  submitCase,
  getAllCases,
  getMyCases,
  getAssignedCases,
  getCaseById,
  assignCase,
  updateStatus,
  addNote,
};
