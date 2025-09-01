const express = require("express");
const router = express.Router();
const authenticateToken = require("../middlewares/authMiddleware");

const {
  createProfile,
  getProfile,
  updateProfileById,
  getAllProfiles,
  getProfileById,
  getNearMeProfiles,
  getFilteredProfiles,
  getRecentlyVisited,
  viewProfile,
  getUserHoroscope,
  submitAadhaarVerification, 
} = require("../controllers/profileController");

const {
  imageConversionMiddlewareMultiple,
} = require("../middlewares/fileUploader");

router.post(
  "/create",
  authenticateToken,
  imageConversionMiddlewareMultiple,
  createProfile
);

router.get("/get", authenticateToken, getProfile);

router.patch(
  "/update/:id",
  authenticateToken,
  imageConversionMiddlewareMultiple,
  updateProfileById
);

router.get("/profiles/nearby", authenticateToken);
router.get("/all", authenticateToken, getAllProfiles);
router.get("/profiles/:id", authenticateToken, getProfileById);
router.get("/near-me", authenticateToken, getNearMeProfiles);
router.get("/search", authenticateToken, getFilteredProfiles);
router.get("/view/:profileId", authenticateToken, viewProfile);
router.get("/recently-visited", authenticateToken, getRecentlyVisited);
router.get("/:profileId/horoscope", authenticateToken, getUserHoroscope);

router.post("/verify-aadhaar", authenticateToken, submitAadhaarVerification);

module.exports = router;
