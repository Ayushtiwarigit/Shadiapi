const express = require("express");
const router = express.Router();
const authenticateToken = require("../middlewares/authMiddleware");
const { getMyNotifications, markAsRead } = require("../controllers/notificationController");

router.get("/get", authenticateToken, getMyNotifications); 
router.patch("/:id/read",  authenticateToken, markAsRead); 

module.exports = router;
