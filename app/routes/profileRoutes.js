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
router.get("/all", authenticateToken, getAllProfiles);
router.get("/profiles/:id", authenticateToken, getProfileById);

router.get("/near-me", authenticateToken, getNearMeProfiles); 

router.get("/search", authenticateToken, getFilteredProfiles); 



module.exports = router;
