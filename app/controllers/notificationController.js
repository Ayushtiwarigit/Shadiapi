const Notification = require("../models/Notification");
const mongoose = require("mongoose");


exports.getMyNotifications = async (req, res) => {
  try {

    const notifications = await Notification.find({ user: req.user.userId })
      .sort({ createdAt: -1 })
      .populate('user', 'email profilePhoto'); 

    if (!notifications.length) {
      return res.status(200).json({ message: "No notifications available" });
    }

    const formattedNotifications = notifications.map(notification => {
      return {
        ...notification.toObject(),
        userProfilePhoto: notification.user.profilePhoto, 
      };
    });

    res.status(200).json({ notifications: formattedNotifications });
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ message: "Error fetching notifications" });
  }
};




exports.markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;

    if (!notificationId) {
      return res.status(400).json({ message: "Notification ID is required" });
    }

    // Check if the notificationId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({ message: "Invalid notification ID format" });
    }

    console.log(`Attempting to update notification with ID: ${notificationId}`);

    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { read: true },
      { new: true }
    );

    if (!notification) {
      console.log(`No notification found with ID: ${notificationId}`);
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({
      message: "Notification marked as read",
      notification,
    });
  } catch (err) {
    console.error("Error updating notification:", err);
    res.status(500).json({ message: "Error updating notification", error: err.message });
  }
};
