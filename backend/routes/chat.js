import express from "express";
import ChatSession from "../models/ChatSession.js";
import ChatMessage from "../models/ChatMessage.js";
import { generateChatTitle } from "../utils/generateTitle.js";

const router = express.Router();


// CREATE CHAT SESSION
router.post("/session", async (req, res) => {
  try {
    console.log("BODY:", req.body);
    const { userId, message } = req.body || {};

     const title = message ? generateChatTitle(message) : "New Chat";

    const session = new ChatSession({
      userId,
      title
    });

    await session.save();

    if (message) {
      await ChatMessage.create({
        sessionId: session._id,
        userId,
        role: "user",
        message
      });
    }

    res.json(session);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// SAVE CHAT MESSAGE 
router.post("/message", async (req, res) => {
  try {

    const { sessionId, userId, role, message } = req.body;

    const chat = new ChatMessage({
      sessionId,
      userId,
      role,
      message
    });

    await chat.save();

    res.json(chat);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// GET SESSION MESSAGES
router.get("/messages/:sessionId", async (req, res) => {
  try {

    const messages = await ChatMessage.find({
      sessionId: req.params.sessionId
    }).sort({ timestamp: 1 });

    res.json(messages);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/sessions/:userId", async (req, res) => {
  try {

    const sessions = await ChatSession.find({
      userId: req.params.userId
    }).sort({ createdAt: -1 });

    res.json(sessions);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/session/:sessionId", async (req, res) => {
  try {

    const { sessionId } = req.params;

    await ChatMessage.deleteMany({ sessionId });

    await ChatSession.findByIdAndDelete(sessionId);

    res.json({ message: "Chat session deleted successfully" });

  } catch (err) {
    console.log("Delete session error:", err)
    res.status(500).json({ error: err.message });
  }
});

router.put("/session/:id", async (req, res) => {
  try{

    const { title } = req.body;
  
    const updated = await ChatSession.findByIdAndUpdate(
      req.params.id,
      { title },
      { new: true }
    );
  
    if (!updated) {
        return res.status(404).json({ error: "Session not found" });
    }
  
    res.json(updated);
  }catch{
    console.error(error);
    res.status(500).json({ error: "Server error"})
  }
});

export default router;