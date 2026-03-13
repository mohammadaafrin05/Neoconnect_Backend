const Case = require("../models/Case");

/**
 * Generates the next tracking ID in the format NEO-YYYY-NNN
 * Increments based on the highest existing ID for the current year.
 */
const generateTrackingId = async () => {
  const year = new Date().getFullYear();
  const prefix = `NEO-${year}-`;

  // Find the latest case for this year and extract the sequence number
  const lastCase = await Case.findOne({
    trackingId: { $regex: `^${prefix}` },
  }).sort({ trackingId: -1 });

  let nextSeq = 1;
  if (lastCase) {
    const parts = lastCase.trackingId.split("-");
    const lastSeq = parseInt(parts[2], 10);
    nextSeq = lastSeq + 1;
  }

  // Zero-pad to 3 digits: NEO-2026-001
  const padded = String(nextSeq).padStart(3, "0");
  return `${prefix}${padded}`;
};

module.exports = { generateTrackingId };
