const Chat = require("../models/chat");

exports.getChatWithUser = async (req, res) => {
  try {
    const loggedInUserId = req.user.userId;
    const otherUserId = req.params.userId;

    if (!loggedInUserId || !otherUserId) {
      return res.status(400).json({ message: "Both user IDs are required" });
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

    res.status(200).json(messages);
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
  
  