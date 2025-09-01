const mongoose = require("mongoose");
const Chat = require("../models/chat");
const axios = require("axios");

exports.getChatWithUser = async (req, res) => {
  try {
    const loggedInUserId = req.user.userId;
    const otherUserId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(loggedInUserId) || !mongoose.Types.ObjectId.isValid(otherUserId)) {
      return res.status(400).json({ message: "Invalid user IDs" });
    }

    if (loggedInUserId === otherUserId) {
      return res.status(400).json({ message: "You cannot chat with yourself." });
    }

    const messages = await Chat.find({
      $or: [
        { sender: loggedInUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: loggedInUserId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate("sender", "email")
      .populate("receiver", "email");

    const validMessages = messages.filter(msg => msg.sender && msg.receiver);

    const formattedMessages = validMessages.map(msg => ({
      _id: msg._id,
      from: {
        _id: msg.sender._id,
        email: msg.sender.email,
      },
      to: {
        _id: msg.receiver._id,
        email: msg.receiver.email,
      },
      message: msg.message,
      timestamp: msg.createdAt,
    }));

    res.status(200).json({
      success: true,
      chatBetween: {
        user1: { _id: loggedInUserId },
        user2: { _id: otherUserId },
      },
      totalMessages: formattedMessages.length,
      messages: formattedMessages,
    });
  } catch (err) {
    console.error("Error fetching chat messages:", err);
    res.status(500).json({ message: "Failed to fetch chat", error: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const senderId = req.user.userId;
    const { receiverId, message } = req.body;

    if (!receiverId || !message) {
      return res.status(400).json({ message: "receiverId and message are required" });
    }

    if (senderId === receiverId) {
      return res.status(400).json({ message: "You cannot send a message to yourself" });
    }

    const newMessage = new Chat({
      sender: senderId,
      receiver: receiverId,
      message,
    });

    const savedMessage = await newMessage.save();

    const populatedMessage = await Chat.findById(savedMessage._id)
      .populate("sender", "email")
      .populate("receiver", "email");

    if (!populatedMessage.sender || !populatedMessage.receiver) {
      return res.status(500).json({ message: "Sender or receiver user not found" });
    }

    const formattedMessage = {
      _id: populatedMessage._id,
      from: {
        _id: populatedMessage.sender._id,
        email: populatedMessage.sender.email,
      },
      to: {
        _id: populatedMessage.receiver._id,
        email: populatedMessage.receiver.email,
      },
      message: populatedMessage.message,
      timestamp: populatedMessage.createdAt,
    };

    res.status(201).json({
      message: "Message sent successfully",
      data: formattedMessage,
    });
  } catch (err) {
    console.error("Error sending message:", err);
    res.status(500).json({ message: "Failed to send message", error: err.message });
  }
};


const askOpenAI = async (prompt) => {
  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
    }
  );

  return response.data.choices[0].message.content;
};
exports.chatWithAI = async (req, res) => {
  const { message, type } = req.body;

  if (!message || !type) {
    return res.status(400).json({ error: "Message and type are required." });
  }

  let prompt = "";

  if (type === "astrology") {
    prompt = `You are an expert astrologer. Answer this astrology-related query: ${message}`;
  } else if (type === "profile") {
    prompt = `You are a profile assistant for a matrimonial platform. Help the user with this: ${message}`;
  } else {
    return res.status(400).json({ error: "Invalid chat type." });
  }

  try {
    const reply = await askOpenAI(prompt);

    // ✅ Send both user's message (prompt) and AI reply
    res.json({
      prompt: message,
      reply,
    });
  } catch (err) {
    console.error("OpenAI Error:", err.response?.data || err.message);

    if (err.response?.data?.code === "insufficient_quota") {
      return res.status(402).json({
        error: "OpenAI API quota exceeded. Please try again later or contact support.",
      });
    }

    res.status(500).json({ error: "Failed to get response from AI." });
  }
};
