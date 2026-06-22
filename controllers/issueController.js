const Issue = require("../models/Issue");


// 🔹 Create Issue
const createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      location,
      latitude,
      longitude,
      image,
    } = req.body;

    // ✅ DUPLICATE CHECK
    const existingIssue = await Issue.findOne({
      location,
      category,
      status: { $ne: "Resolved" }
    });

    if (existingIssue) {
      return res.status(400).json({
        message: "Similar complaint already exists in this location."
      });
    }

    const issue = await Issue.create({
      title,
      description,
      category,
      location,
      latitude,
      longitude,
      image,
      user: req.user._id,
    });

    res.status(201).json(issue);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// 🔹 Get All Issues (FIXED: role-based filtering)
const getIssues = async (req, res) => {
  try {
    const { status, category, search } = req.query;

    let filter = {};

    // ✅ If citizen → show only their complaints
    if (req.user.role === "citizen") {
      filter.user = req.user._id;
    }

    if (status) filter.status = status;
    if (category) filter.category = category;

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    const issues = await Issue.find(filter)
      .populate("user", "name email");

    res.json(issues);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// 🔹 Get Single Issue
const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate("user", "name email");

    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // ✅ Citizen cannot view others' issues
    if (
      req.user.role === "citizen" &&
      issue.user._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(issue);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// 🔹 Update Issue Status (Admin Only)
const updateIssueStatus = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // ✅ Only admin can update status
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can update status" });
    }

    issue.status = req.body.status;

    if (req.body.status === "Resolved") {
      issue.resolvedAt = new Date();
    }

    const updatedIssue = await issue.save();

    res.json(updatedIssue);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// 🔹 Delete Issue (Owner or Admin)
const deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ message: "Issue not found" });
    }

    // ✅ Only owner or admin can delete
    if (
      req.user.role !== "admin" &&
      issue.user.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Not authorized to delete" });
    }

    await issue.deleteOne();

    res.json({ message: "Issue deleted successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// 🔹 Get Issue Statistics (Admin Only)
const getIssueStats = async (req, res) => {
  try {

    // ✅ Only admin can see stats
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    const total = await Issue.countDocuments();

    const pending = await Issue.countDocuments({ status: "Pending" });
    const inProgress = await Issue.countDocuments({ status: "In Progress" });
    const resolved = await Issue.countDocuments({ status: "Resolved" });

    const water = await Issue.countDocuments({ category: "Water" });
    const road = await Issue.countDocuments({ category: "Road" });
    const electricity = await Issue.countDocuments({ category: "Electricity" });
    const garbage = await Issue.countDocuments({ category: "Garbage" });
    const other = await Issue.countDocuments({ category: "Other" });

    res.json({
      total,
      pending,
      inProgress,
      resolved,
      byCategory: {
        Water: water,
        Road: road,
        Electricity: electricity,
        Garbage: garbage,
        Other: other,
      },
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// ✅ EXPORT
module.exports = {
  createIssue,
  getIssues,
  getIssueById,
  updateIssueStatus,
  deleteIssue,
  getIssueStats,
};