const { Digest, Minutes, Impact } = require("../models/PublicContent");

// --- Digest ---
const getDigests = async (req, res) => {
  try {
    const digests = await Digest.find({ isPublished: true })
      .populate("publishedBy", "name")
      .sort({ createdAt: -1 });
    res.json(digests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createDigest = async (req, res) => {
  try {
    const digest = await Digest.create({
      ...req.body,
      publishedBy: req.user._id,
    });
    res.status(201).json(digest);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --- Minutes ---
const getMinutes = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const minutes = await Minutes.find(filter)
      .populate("uploadedBy", "name")
      .sort({ date: -1 });
    res.json(minutes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadMinutes = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "PDF file is required" });
    }

    const minutes = await Minutes.create({
      title: req.body.title,
      date: new Date(req.body.date),
      description: req.body.description,
      filename: req.file.filename,
      originalName: req.file.originalname,
      uploadedBy: req.user._id,
    });

    res.status(201).json(minutes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --- Impact Tracking ---
const getImpact = async (req, res) => {
  try {
    const impact = await Impact.find()
      .populate("relatedCase", "trackingId")
      .sort({ createdAt: -1 });
    res.json(impact);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addImpact = async (req, res) => {
  try {
    const entry = await Impact.create({
      ...req.body,
      addedBy: req.user._id,
    });
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getDigests, createDigest,
  getMinutes, uploadMinutes,
  getImpact, addImpact,
};
