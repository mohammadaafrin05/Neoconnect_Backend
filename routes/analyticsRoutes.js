const express = require("express");
const router = express.Router();
const {
  getOverview,
  getCasesByDepartment,
  getCasesByCategory,
  getCasesByStatus,
  getHotspots,
} = require("../controllers/analyticsController");
const { protect, authorize } = require("../middleware/auth");

const canView = authorize("secretariat", "admin");

router.get("/overview", protect, canView, getOverview);
router.get("/by-department", protect, canView, getCasesByDepartment);
router.get("/by-category", protect, canView, getCasesByCategory);
router.get("/by-status", protect, canView, getCasesByStatus);
router.get("/hotspots", protect, canView, getHotspots);

module.exports = router;
