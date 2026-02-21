import express from "express";
import dotenv from "dotenv";
import Groq from "groq-sdk";

import Ticket from "../models/Ticket.js";
import Conversation from "../models/Conversation.js";

dotenv.config();

const router = express.Router();

// Initialize Groq
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// POST /api/chat
router.post("/", async (req, res) => {
  try {
    const { message, userId } = req.body;

    // 1️⃣ Validation
    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const user = userId || "U1";

    // 2️⃣ Get or create conversation
    let conversation = await Conversation.findOne({ userId: user });

    if (!conversation) {
      conversation = new Conversation({
        userId: user,
        messages: [],
      });
    }

    // 3️⃣ Add user message
    conversation.messages.push({
      role: "user",
      content: message,
    });

    // 4️⃣ Prepare last 6 messages for context
    const recentMessages = conversation.messages
    .slice(-6)
    .map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const messages = [
      {
        role: "system",
        content:
          "You are an IT support assistant. If the issue cannot be solved easily or is serious, reply ONLY with the word TICKET. Otherwise, provide a helpful troubleshooting solution.",
      },
      ...recentMessages,
    ];

    // 5️⃣ Call Groq
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages,
    });

    const aiReply = completion.choices[0].message.content.trim();

    // 6️⃣ Save AI reply
    conversation.messages.push({
      role: "assistant",
      content: aiReply,
    });

    await conversation.save();

    // 7️⃣ Ticket logic
    if (aiReply === "TICKET") {
      const ticket = await Ticket.create({
        userId: user,
        issueSummary: message,
        priority: "HIGH",
      });

      return res.json({
        reply: "Issue could not be resolved. Ticket created.",
        ticketId: ticket._id,
      });
    }

    // 8️⃣ Normal response
    return res.json({
      reply: aiReply,
    });
  } catch (error) {
    console.error("Chat error FULL:", error);

    return res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
});

export default router;