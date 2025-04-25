const express = require("express");
const router = express.Router();
const authenticateToken = require("../middlewares/authMiddleware");
const { sendRequest } = require("../controllers/interestController");

router.post("/request", authenticateToken, sendRequest); 

module.exports = router;
