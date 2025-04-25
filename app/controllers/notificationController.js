const Notification = require("../models/Notification");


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



/*
exports.getMyNotifications = async (req, res) => {
    try {
      console.log('User ID:', req.user.userId);
      const notifications = await Notification.find({ user: req.user.userId }).sort({ createdAt: -1 });
  
      if (notifications.length === 0) {
        return res.status(200).json({ message: "No notifications available" });
      }
  
      res.status(200).json(notifications);
    } catch (err) {
      console.error('Error:', err);
      res.status(500).json({ message: "Error fetching notifications" });
    }
  };
  */

  exports.markAsRead = async (req, res) => {
    try {
      // Ensure the notification ID exists in the request
      const notificationId = req.params.id;
      if (!notificationId) {
        return res.status(400).json({ message: "Notification ID is required" });
      }
  
      // Update the notification to mark it as read
      const notification = await Notification.findByIdAndUpdate(notificationId, { read: true });
  
      // Check if the notification was found
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }
  
      res.status(200).json({ message: "Notification marked as read" });
    } catch (err) {
      console.error("Error updating notification:", err);
      res.status(500).json({ message: "Error updating notification" });
    }
  };
  