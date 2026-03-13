const Poll = require("../models/Poll");

// POST /api/polls — Create a new poll (secretariat/admin)
const createPoll = async (req, res) => {
  try {
    const { question, options, closesAt } = req.body;

    if (!options || options.length < 2) {
      return res.status(400).json({ message: "At least 2 options are required" });
    }

    const poll = await Poll.create({
      question,
      options: options.map((text) => ({ text, votes: [] })),
      createdBy: req.user._id,
      closesAt: closesAt ? new Date(closesAt) : undefined,
    });

    res.status(201).json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/polls — All active polls
const getPolls = async (req, res) => {
  try {
    const polls = await Poll.find({ isActive: true })
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.json(polls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/polls/:id — Single poll with results
const getPollById = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id).populate("createdBy", "name");
    if (!poll) return res.status(404).json({ message: "Poll not found" });

    res.json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/polls/:id/vote — Cast a vote
const vote = async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const poll = await Poll.findById(req.params.id);

    if (!poll) return res.status(404).json({ message: "Poll not found" });
    if (!poll.isActive) return res.status(400).json({ message: "This poll is closed" });

    // Check if user already voted in any option
    const alreadyVoted = poll.options.some((opt) =>
      opt.votes.map((v) => v.toString()).includes(req.user._id.toString())
    );

    if (alreadyVoted) {
      return res.status(400).json({ message: "You have already voted in this poll" });
    }

    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ message: "Invalid option index" });
    }

    poll.options[optionIndex].votes.push(req.user._id);
    await poll.save();

    res.json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/polls/:id/close — Close a poll (secretariat/admin)
const closePoll = async (req, res) => {
  try {
    const poll = await Poll.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!poll) return res.status(404).json({ message: "Poll not found" });

    res.json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createPoll, getPolls, getPollById, vote, closePoll };
