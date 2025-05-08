const mongoose = require('mongoose');
const Chat = require('../models/chat'); 

exports.getChatWithUser = async (req, res) => {
  try {
    const loggedInUserId = req.user.userId;  // Logged-in user's ID
    const otherUserId = req.params.userId;   // The other user whose messages we want to fetch

    // Validate user IDs
    if (!mongoose.Types.ObjectId.isValid(loggedInUserId) || !mongoose.Types.ObjectId.isValid(otherUserId)) {
      return res.status(400).json({ message: "Invalid user IDs" });
    }

    // Find messages between the logged-in user and the selected user
    const messages = await Chat.find({
      $or: [
        { sender: loggedInUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: loggedInUserId },
      ],
    })
    .sort({ createdAt: 1 })  // Sorting messages by creation date
    .populate("sender", "email")  // Populating sender's email (you can also populate other fields as needed)
    .populate("receiver", "email");  // Populating receiver's email

    // Check if no messages were found
    if (messages.length === 0) {
      return res.status(200).json({
        success: true,
        chatBetween: { user1: loggedInUserId, user2: otherUserId },
        totalMessages: 0,
        messages: [],
      });
    }

    // Return the found messages
    res.status(200).json({
      success: true,
      chatBetween: { user1: loggedInUserId, user2: otherUserId },
      totalMessages: messages.length,
      messages,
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
  
      const newMessage = new Chat({
        sender: senderId,
        receiver: receiverId,
        message,
      });
  
      const savedMessage = await newMessage.save();
  
      // Correct way to populate after saving
      const populatedMessage = await Chat.findById(savedMessage._id)
        .populate("sender", "email")
        .populate("receiver", "email");
  
      res.status(201).json({
        message: "Message sent successfully",
        data: populatedMessage,
      });
    } catch (err) {
      console.error("Error sending message:", err);
      res.status(500).json({ message: "Failed to send message", error: err.message });
    }
  };
  
  