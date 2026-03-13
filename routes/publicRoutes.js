const express = require("express");
const router = express.Router();
const {
  getDigests, createDigest,
  getMinutes, uploadMinutes,
  getImpact, addImpact,
} = require("../controllers/publicController");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

const canManage = authorize("secretariat", "admin");

// Quarterly digest
router.get("/digests", protect, getDigests);
router.post("/digests", protect, canManage, createDigest);

// Minutes archive
router.get("/minutes", protect, getMinutes);
router.post("/minutes", protect, canManage, upload.single("file"), uploadMinutes);

// Impact tracking
router.get("/impact", protect, getImpact);
router.post("/impact", protect, canManage, addImpact);

module.exports = router;
