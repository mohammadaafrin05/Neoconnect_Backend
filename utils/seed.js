require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Case = require("../models/Case");
const Poll = require("../models/Poll");
const { Digest, Impact } = require("../models/PublicContent");

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB for seeding...");

  // Wipe existing data
  await Promise.all([
    User.deleteMany({}),
    Case.deleteMany({}),
    Poll.deleteMany({}),
    Digest.deleteMany({}),
    Impact.deleteMany({}),
  ]);

  // --- Create Users ---
  const users = await User.insertMany([
    { name: "Admin User", email: "admin@neoconnect.com", password: await bcrypt.hash("password123", 10), role: "admin", department: "IT" },
    { name: "Sarah Lim", email: "secretariat@neoconnect.com", password: await bcrypt.hash("password123", 10), role: "secretariat", department: "Management" },
    { name: "James Tan", email: "manager@neoconnect.com", password: await bcrypt.hash("password123", 10), role: "case_manager", department: "Operations" },
    { name: "Alice Wong", email: "staff1@neoconnect.com", password: await bcrypt.hash("password123", 10), role: "staff", department: "HR" },
    { name: "Bob Ng", email: "staff2@neoconnect.com", password: await bcrypt.hash("password123", 10), role: "staff", department: "Finance" },
    { name: "Carol Chen", email: "staff3@neoconnect.com", password: await bcrypt.hash("password123", 10), role: "staff", department: "Operations" },
  ]);

  const [admin, secretariat, caseManager, staff1, staff2, staff3] = users;

  // --- Create Cases ---
  const cases = await Case.insertMany([
    {
      trackingId: "NEO-2026-001",
      submittedBy: staff1._id,
      isAnonymous: false,
      category: "Safety",
      department: "HR",
      location: "Block A, Level 2",
      severity: "High",
      description: "The fire extinguisher on Level 2 has been missing for over a week. This is a serious safety hazard.",
      status: "Assigned",
      assignedTo: caseManager._id,
      assignedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      lastActivityAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      trackingId: "NEO-2026-002",
      submittedBy: staff2._id,
      isAnonymous: false,
      category: "Facilities",
      department: "Finance",
      location: "Pantry, Level 3",
      severity: "Low",
      description: "The microwave in the Level 3 pantry has been broken for two months. Staff have to go to Level 1 to heat food.",
      status: "In Progress",
      assignedTo: caseManager._id,
      assignedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      lastActivityAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      notes: [{ author: caseManager._id, authorName: "James Tan", content: "Contacted facilities team. Replacement unit ordered, ETA 3 days." }],
    },
    {
      trackingId: "NEO-2026-003",
      isAnonymous: true,
      category: "HR",
      department: "Operations",
      location: "Operations Floor",
      severity: "Medium",
      description: "Management has been ignoring overtime hours. Many staff are working past 8pm without compensation.",
      status: "New",
      lastActivityAt: new Date(),
    },
    {
      trackingId: "NEO-2026-004",
      submittedBy: staff3._id,
      isAnonymous: false,
      category: "Policy",
      department: "Operations",
      location: "Conference Room B",
      severity: "Medium",
      description: "The new leave application policy was implemented without any staff consultation or notice period.",
      status: "Resolved",
      assignedTo: caseManager._id,
      assignedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      resolvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      notes: [{ author: caseManager._id, authorName: "James Tan", content: "HR has acknowledged the oversight and will circulate updated policy with 2-week notice." }],
    },
    {
      trackingId: "NEO-2026-005",
      submittedBy: staff1._id,
      isAnonymous: false,
      category: "Safety",
      department: "HR",
      location: "Stairwell C",
      severity: "High",
      description: "Emergency lighting in Stairwell C is flickering and sometimes goes out completely.",
      status: "Escalated",
      assignedTo: caseManager._id,
      assignedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      lastActivityAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
    },
  ]);

  // --- Create Poll ---
  await Poll.create({
    question: "How satisfied are you with the current remote work policy?",
    options: [
      { text: "Very Satisfied", votes: [staff1._id, staff3._id] },
      { text: "Satisfied", votes: [staff2._id] },
      { text: "Neutral", votes: [] },
      { text: "Dissatisfied", votes: [] },
    ],
    createdBy: secretariat._id,
    isActive: true,
  });

  // --- Create Digest ---
  await Digest.create({
    title: "Q1 2026 Workplace Improvement Summary",
    quarter: "Q1 2026",
    summary: "A strong quarter for facility improvements and policy updates across all departments.",
    content: `## Overview\n\nThis quarter saw significant progress on long-standing staff concerns. The facilities team resolved 14 out of 17 open cases, with a focus on common areas and safety compliance.\n\n## Key Wins\n- Emergency lighting replaced in 3 stairwells\n- Pantry equipment upgraded across 4 floors\n- Overtime compensation policy revised after staff feedback\n\n## Looking Ahead\n\nQ2 will focus on HR process improvements and the roll-out of the new flexible hours pilot program.`,
    publishedBy: secretariat._id,
    isPublished: true,
  });

  // --- Create Impact entries ---
  await Impact.insertMany([
    {
      issueRaised: "Emergency lighting failures in stairwells",
      actionTaken: "Facilities team replaced all faulty units and implemented monthly inspection schedule",
      result: "Zero lighting failures reported in Q1 2026. 3 stairwells fully compliant.",
      quarter: "Q1 2026",
      addedBy: secretariat._id,
    },
    {
      issueRaised: "Overtime compensation not being tracked",
      actionTaken: "HR revised overtime policy and introduced digital timesheet system",
      result: "All overtime hours now logged. Backpay processed for 12 affected staff.",
      quarter: "Q1 2026",
      addedBy: secretariat._id,
    },
  ]);

  console.log("✅ Seed data inserted successfully!");
  console.log("\n📋 Demo Login Credentials:");
  console.log("  Admin:        admin@neoconnect.com / password123");
  console.log("  Secretariat:  secretariat@neoconnect.com / password123");
  console.log("  Case Manager: manager@neoconnect.com / password123");
  console.log("  Staff:        staff1@neoconnect.com / password123");

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
