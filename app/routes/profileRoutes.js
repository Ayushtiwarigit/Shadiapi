const express = require('express');
const router = express.Router();
const authenticateToken = require('../middlewares/authMiddleware'); // Middleware to authenticate token
const { createProfile, getProfile } = require('../controllers/profileController');
const { imageConversionMiddlewareMultiple } = require('../middlewares/fileUploader');


// Protected routes
router.post('/create', authenticateToken,imageConversionMiddlewareMultiple, createProfile);  // Only logged-in users can create profiles
router.get('/get', authenticateToken, getProfile);  // Only logged-in users can get their profile

module.exports = router;
