import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  role: String, // "user" or "assistant"
  content: String,
});

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    messages: [messageSchema],
  },
  { timestamps: true }
);

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;