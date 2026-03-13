const Case = require("../models/Case");

// GET /api/analytics/overview
const getOverview = async (req, res) => {
  try {
    const [
      totalCases,
      openCases,
      resolvedCases,
      escalatedCases,
    ] = await Promise.all([
      Case.countDocuments(),
      Case.countDocuments({ status: { $in: ["New", "Assigned", "In Progress", "Pending"] } }),
      Case.countDocuments({ status: "Resolved" }),
      Case.countDocuments({ status: "Escalated" }),
    ]);

    res.json({ totalCases, openCases, resolvedCases, escalatedCases });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/analytics/by-department
const getCasesByDepartment = async (req, res) => {
  try {
    const data = await Case.aggregate([
      { $match: { status: { $ne: "Resolved" } } },
      {
        $group: {
          _id: "$department",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $project: { department: "$_id", count: 1, _id: 0 } },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/analytics/by-category
const getCasesByCategory = async (req, res) => {
  try {
    const data = await Case.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $project: { category: "$_id", count: 1, _id: 0 } },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/analytics/by-status
const getCasesByStatus = async (req, res) => {
  try {
    const data = await Case.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      { $project: { status: "$_id", count: 1, _id: 0 } },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/analytics/hotspots
// A hotspot: 5+ complaints from same department with same category
const getHotspots = async (req, res) => {
  try {
    const HOTSPOT_THRESHOLD = 5;

    const data = await Case.aggregate([
      {
        $group: {
          _id: { department: "$department", category: "$category" },
          count: { $sum: 1 },
          cases: { $push: "$trackingId" },
        },
      },
      { $match: { count: { $gte: HOTSPOT_THRESHOLD } } },
      { $sort: { count: -1 } },
      {
        $project: {
          department: "$_id.department",
          category: "$_id.category",
          count: 1,
          cases: 1,
          _id: 0,
        },
      },
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getOverview,
  getCasesByDepartment,
  getCasesByCategory,
  getCasesByStatus,
  getHotspots,
};
