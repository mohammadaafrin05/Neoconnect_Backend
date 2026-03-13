const express = require("express");
const router = express.Router();
const { createPoll, getPolls, getPollById, vote, closePoll } = require("../controllers/pollController");
const { protect, authorize } = require("../middleware/auth");

router.post("/", protect, authorize("secretariat", "admin"), createPoll);
router.get("/", protect, getPolls);
router.get("/:id", protect, getPollById);
router.post("/:id/vote", protect, vote);
router.patch("/:id/close", protect, authorize("secretariat", "admin"), closePoll);

module.exports = router;
