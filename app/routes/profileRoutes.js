const express = require("express");
const router = express.Router();
const authenticateToken = require("../middlewares/authMiddleware");
const {
  createProfile,
  getProfile,
  updateProfileById,
  getAllProfiles,
  updateExtraProfileInfo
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
router.put("/profile/extra-info",  authenticateToken, updateExtraProfileInfo);

module.exports = router;
