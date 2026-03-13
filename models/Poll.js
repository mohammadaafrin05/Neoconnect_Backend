const mongoose = require("mongoose");

const pollOptionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  votes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
});

const pollSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [pollOptionSchema],
      validate: {
        validator: (opts) => opts.length >= 2,
        message: "A poll must have at least 2 options",
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    closesAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Virtual: total vote count across all options
pollSchema.virtual("totalVotes").get(function () {
  return this.options.reduce((sum, opt) => sum + opt.votes.length, 0);
});

pollSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Poll", pollSchema);
