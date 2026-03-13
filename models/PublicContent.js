const mongoose = require("mongoose");

// Quarterly digest articles
const digestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    quarter: { type: String, required: true }, // e.g. "Q1 2026"
    summary: { type: String, required: true },
    content: { type: String, required: true },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Minutes archive (PDF uploads)
const minutesSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String },
    filename: { type: String, required: true },
    originalName: { type: String },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Impact tracking entries
const impactSchema = new mongoose.Schema(
  {
    issueRaised: { type: String, required: true },
    actionTaken: { type: String, required: true },
    result: { type: String, required: true },
    relatedCase: { type: mongoose.Schema.Types.ObjectId, ref: "Case" },
    quarter: { type: String }, // e.g. "Q1 2026"
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const Digest = mongoose.model("Digest", digestSchema);
const Minutes = mongoose.model("Minutes", minutesSchema);
const Impact = mongoose.model("Impact", impactSchema);

module.exports = { Digest, Minutes, Impact };
