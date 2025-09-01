const express = require("express");
const router = express.Router();
const { getChatWithUser,sendMessage,chatWithAI} = require("../controllers/chatController");
const authenticateToken = require("../middlewares/authMiddleware")

router.get("/:userId", authenticateToken, getChatWithUser);
router.post("/send", authenticateToken, sendMessage); 
router.post("/ai", authenticateToken, chatWithAI);

module.exports = router;
