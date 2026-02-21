import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: "*"
}));
app.use(express.json());

// Routes
app.get("/", (req, res) => {
  res.send("AI Support Agent Backend Running 🚀");
});

app.use("/api/tickets", ticketRoutes);
app.use("/api/chat", chatRoutes);

// Port
const PORT = process.env.PORT || 5000;

// 🔥 Start server ONLY after DB connects
const startServer = async () => {
  try {
    await connectDB();

    mongoose.set("strictQuery", false);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server start error:", error);
  }
};

startServer();