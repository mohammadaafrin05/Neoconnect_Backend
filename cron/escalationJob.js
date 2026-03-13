const cron = require("node-cron");
const Case = require("../models/Case");

/**
 * Returns true if the given date is more than `days` working days ago.
 * Working days = Mon–Fri (we skip weekends).
 */
const isOverWorkingDays = (date, days) => {
  if (!date) return false;

  let count = 0;
  const cursor = new Date(date);
  const now = new Date();

  while (cursor < now) {
    const day = cursor.getDay(); // 0=Sun, 6=Sat
    if (day !== 0 && day !== 6) count++;
    if (count >= days) return true;
    cursor.setDate(cursor.getDate() + 1);
  }

  return false;
};

const runEscalationCheck = async () => {
  console.log(`[Escalation Cron] Running check at ${new Date().toISOString()}`);

  try {
    // Find all assigned/in-progress cases that haven't been touched in a while
    const staleCases = await Case.find({
      status: { $in: ["Assigned", "In Progress"] },
      assignedTo: { $exists: true, $ne: null },
    });

    let escalated = 0;
    let reminded = 0;

    for (const c of staleCases) {
      const referenceDate = c.assignedAt || c.createdAt;

      if (isOverWorkingDays(referenceDate, 7)) {
        // Auto-escalate
        c.status = "Escalated";
        c.lastActivityAt = new Date();
        await c.save();
        escalated++;
        console.log(`[Escalation Cron] Escalated case ${c.trackingId}`);
      } else if (isOverWorkingDays(referenceDate, 5) && !c.escalationReminderSent) {
        // Send a reminder warning at 5 days (2 days before hard escalation)
        // In production this would trigger an email — for now we just flag it
        c.escalationReminderSent = true;
        await c.save();
        reminded++;
        console.log(`[Escalation Cron] Reminder flagged for ${c.trackingId}`);
      }
    }

    console.log(`[Escalation Cron] Done — escalated: ${escalated}, reminded: ${reminded}`);
  } catch (err) {
    console.error("[Escalation Cron] Error:", err.message);
  }
};

const startEscalationCron = () => {
  // Runs every day at 8:00 AM
  cron.schedule("0 8 * * *", runEscalationCheck, {
    timezone: "Asia/Kuala_Lumpur", // Adjust to your locale
  });

  console.log("⏰ Escalation cron job scheduled (daily at 08:00)");
};

module.exports = { startEscalationCron, runEscalationCheck };
