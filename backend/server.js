const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/campusDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Schema
const complaintSchema = new mongoose.Schema({
  title: String,
  description: String,
  priority: String,
  location: String,
  status: { type: String, default: "pending" },
  adminMessage: String,
  rejectionReason: String,
  createdAt: { type: Date, default: Date.now }
});

const Complaint = mongoose.model("Complaint", complaintSchema);

// Add complaint
app.post("/add", async (req, res) => {
  const data = new Complaint(req.body);
  await data.save();
  res.json({ success: true });
});

// Get all complaints
app.get("/all", async (req, res) => {
  const data = await Complaint.find();
  res.json(data);
});

// Resolve
app.put("/resolve/:id", async (req, res) => {
  await Complaint.findByIdAndUpdate(req.params.id, {
    status: "resolved",
    adminMessage: req.body.message || "Work completed by authorities"
  });
  res.json({ success: true });
});

// Reject
app.put("/reject/:id", async (req, res) => {
  await Complaint.findByIdAndUpdate(req.params.id, {
    status: "rejected",
    rejectionReason: req.body.reason || "Invalid complaint"
  });
  res.json({ success: true });
});

// Approve (Done)
app.put("/approve/:id", async (req, res) => {
  await Complaint.findByIdAndUpdate(req.params.id, {
    status: "approved"
  });
  res.json({ success: true });
});

// Delete
app.delete("/delete/:id", async (req, res) => {
  await Complaint.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// 📊 Aggregation Stats
app.get("/stats", async (req, res) => {
  const stats = await Complaint.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } }
  ]);
  res.json(stats);
});

app.listen(3000, () => console.log("Server running on port 3000"));