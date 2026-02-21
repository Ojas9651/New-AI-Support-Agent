import express from "express";
import Ticket from "../models/Ticket.js";

const router = express.Router();

//
// CREATE TICKET
// POST /api/tickets
//
router.post("/", async (req, res) => {
  try {
    const { userId, issueSummary, priority } = req.body;

    if (!issueSummary) {
      return res.status(400).json({ message: "Issue summary is required" });
    }

    const ticket = await Ticket.create({
      userId: userId || "U1",
      issueSummary,
      priority: priority || "MEDIUM",
      status: "OPEN",
    });

    return res.status(201).json(ticket);
  } catch (error) {
    console.error("Create ticket error:", error);
    return res.status(500).json({ message: "Failed to create ticket" });
  }
});

//
// GET ALL TICKETS
// GET /api/tickets
//
router.get("/", async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 });
    return res.json(tickets);
  } catch (error) {
    console.error("Fetch tickets error:", error);
    return res.status(500).json({ message: "Failed to fetch tickets" });
  }
});

//
// GET SINGLE TICKET
// GET /api/tickets/:id
//
router.get("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    return res.json(ticket);
  } catch (error) {
    console.error("Fetch single ticket error:", error);
    return res.status(500).json({ message: "Error fetching ticket" });
  }
});

//
// UPDATE TICKET STATUS
// PUT /api/tickets/:id
//
router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    return res.json(ticket);
  } catch (error) {
    console.error("Update ticket error:", error);
    return res.status(500).json({ message: "Failed to update ticket" });
  }
});

export default router;