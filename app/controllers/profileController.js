const Profile = require("../models/profile"); 
const jwt = require("jsonwebtoken");
const {User} = require("../models/user"); 

const { profileValidator } = require("../validators/profileValidator");
const moment = require("moment");
const mongoose = require("mongoose");

exports.createProfile = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("Authenticated user:", req.user);

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized, user not found" });
    }

    let profileData = { ...req.body };

    profileData.user = req.user.userId.toString();

    if (typeof profileData.personalDetails === "string") {
      profileData.personalDetails = JSON.parse(profileData.personalDetails);
    }
    if (typeof profileData.lifestyle === "string") {
      profileData.lifestyle = JSON.parse(profileData.lifestyle);
    }

    if (req.convertedFiles && req.convertedFiles["profilePhoto"]) {
      profileData.profilePhoto = req.convertedFiles["profilePhoto"][0];
    }

    const { error } = profileValidator.validate(profileData);
    if (error) {
      return res
        .status(400)
        .json({ message: "Validation error", error: error.details[0].message });
    }

    const profile = new Profile(profileData);
    await profile.save();

    res.status(201).json({ message: "Profile created successfully", profile });
  } catch (err) {
    console.error("Error creating profile:", err);
    res
      .status(500)
      .json({ message: "Failed to create profile", error: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized, user not found" });
    }

    const profile = await Profile.findOne({ user: req.user.userId });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json(profile);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res
      .status(500)
      .json({ error: "Failed to fetch profile", details: error.message });
  }
};

exports.updateProfileById = async (req, res) => {
  try {
    const profileId = req.params.id;
    const userId = req.user.userId;
    const isAdmin = req.user.role === "admin";

    if (!profileId || !mongoose.isValidObjectId(profileId)) {
      return res.status(400).json({ message: "Invalid profile ID" });
    }

    const existingProfile = await Profile.findById(profileId);
    if (!existingProfile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    if (!isAdmin && existingProfile.user.toString() !== userId) {
      return res.status(403).json({ message: "Forbidden: Not your profile" });
    }

    const updateFields = {};

    for (const key in req.body) {
      if (key === "personalDetails") {
        const personal = typeof req.body[key] === "string" ? JSON.parse(req.body[key]) : req.body[key];
        for (const field in personal) {
          updateFields[`personalDetails.${field}`] = personal[field];
        }
      } else if (key === "lifestyle") {
        const lifestyleArray = typeof req.body[key] === "string" ? JSON.parse(req.body[key]) : req.body[key];
        updateFields["lifestyle"] = lifestyleArray;
      } else {
        updateFields[key] = req.body[key];
      }
    }

    if (req.convertedFiles && req.convertedFiles["profilePhoto"]) {
      updateFields.profilePhoto = req.convertedFiles["profilePhoto"][0];
    }

    if (req.convertedFiles && req.convertedFiles["images"]) {
      const newImages = req.convertedFiles["images"];
      const currentImages = existingProfile.images || [];

      const totalImages = currentImages.length + newImages.length;
      if (totalImages > 9) {
        return res.status(400).json({
          message: `You can upload a maximum of 9 images. Currently you have ${currentImages.length} and are trying to add ${newImages.length}.`,
        });
      }

      updateFields.images = [...currentImages, ...newImages];
    }

    const updatedProfile = await Profile.findByIdAndUpdate(
      profileId,
      { $set: updateFields },
      { new: true }
    );

    res.status(200).json({
      message: "Profile updated successfully",
      profile: updatedProfile,
    });
  } catch (err) {
    console.error("Error updating profile by ID:", err);
    res.status(500).json({
      message: "Failed to update profile",
      error: err.message,
    });
  }
};



exports.getAllProfiles = async (req, res) => {
  try {
    const loggedInUserId = req.user?.userId;

    if (!loggedInUserId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const currentUserProfile = await Profile.findOne({ user: loggedInUserId });

    if (!currentUserProfile || !currentUserProfile.gender) {
      return res
        .status(404)
        .json({ message: "Your profile must exist with gender specified" });
    }

    const oppositeGender =
      currentUserProfile.gender === "male" ? "female" : "male";

    const filters = {
      gender: oppositeGender,
      user: { $ne: loggedInUserId },
    };

    if (req.query.education) {
      filters.education = req.query.education;
    }

    if (req.query.profession) {
      filters.profession = req.query.profession;
    }

    if (req.query.height) {
      filters.height = req.query.height;
    }

    if (req.query.rashi) {
      filters.rashi = req.query.rashi;
    }

    if (req.query.livingCountry) {
      filters.livingCountry = req.query.livingCountry;
    }

    if (req.query.community) {
      filters.community = req.query.community;
    }

    if (req.query.income) {
      filters.income = req.query.income;
    }

    if (req.query.maxIncome) {
      filters.income = { $lte: req.query.maxIncome };
    }

    if (req.query.state) {
      filters.state = req.query.state;
    }

    if (req.query.city) {
      filters.city = req.query.city;
    }

    const today = moment();
    if (req.query.minAge || req.query.maxAge) {
      const dobFilter = {};
      if (req.query.maxAge) {
        dobFilter.$gte = today
          .clone()
          .subtract(req.query.maxAge, "years")
          .toDate();
      }
      if (req.query.minAge) {
        dobFilter.$lte = today
          .clone()
          .subtract(req.query.minAge, "years")
          .toDate();
      }
      filters["personalDetails.dob"] = dobFilter;
    }

    const profiles = await Profile.find(filters)
      .populate("user", "email")
      .sort({ createdAt: -1 });

    res.status(200).json(profiles);
  } catch (err) {
    console.error("Error fetching filtered profiles:", err);
    res
      .status(500)
      .json({ message: "Failed to fetch profiles", error: err.message });
  }
};

exports.getNearMeProfiles = async (req, res) => {
  try {
    const loggedInUserId = req.user?.userId;

    if (!loggedInUserId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const myProfile = await Profile.findOne({ user: loggedInUserId });

    if (!myProfile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const { city, state, location } = myProfile;

    if (!location || !location.coordinates) {
      const randomProfile = await Profile.findOne({
        user: { $ne: loggedInUserId },
      }).populate("user", "email");

      if (!randomProfile) {
        return res.status(404).json({ message: "No other profiles found" });
      }

      return res.status(200).json([randomProfile]);
    }

    const [longitude, latitude] = location.coordinates;
    const maxDistance = 1000000; 

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ message: "Invalid coordinates" });
    }

    const userLocation = {
      type: "Point",
      coordinates: [longitude, latitude],
    };

    const profiles = await Profile.find({
      user: { $ne: loggedInUserId },
      location: {
        $near: {
          $geometry: userLocation,
          $maxDistance: maxDistance,
        },
      },
    })
      .populate("user", "email")
      .sort({ createdAt: -1 });

    if (profiles.length === 0) {
      const fallbackProfiles = await Profile.find({
        user: { $ne: loggedInUserId },
      }).limit(5);
      return res.status(200).json(fallbackProfiles);
    }

    res.status(200).json(profiles);
  } catch (err) {
    console.error("Error fetching nearby profiles:", err);
    res
      .status(500)
      .json({ message: "Failed to fetch nearby profiles", error: err.message });
  }
};

exports.getProfileById = async (req, res) => {
  try {
    const profileId = req.params.id;

    if (!profileId) {
      return res.status(400).json({ message: "Profile ID is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(profileId)) {
      return res.status(400).json({ message: "Invalid profile ID" });
    }

    const profile = await Profile.findById(profileId).populate("user", "email");

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json(profile);
  } catch (err) {
    console.error("Error fetching profile by ID:", err);
    res
      .status(500)
      .json({ message: "Failed to fetch profile", error: err.message });
  }
};

exports.getFilteredProfiles = async (req, res) => {
  try {
    const loggedInUserId = req.user?.userId;

    if (!loggedInUserId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const currentUserProfile = await Profile.findOne({ user: loggedInUserId });

    if (!currentUserProfile || !currentUserProfile.gender) {
      return res.status(200).json({
        message: "Your profile must exist with gender specified",
        data: [],
      });
    }

    const oppositeGender =
      currentUserProfile.gender === "male" ? "female" : "male";

    const filters = {
      gender: oppositeGender,
      user: { $ne: loggedInUserId },
    };

    if (req.query.name) {
      filters["personalDetails.firstName"] = {
        $regex: req.query.name,
        $options: "i", 
      };
    }

    if (req.query.id) {
      filters["_id"] = req.query.id;
    }

    const profiles = await Profile.find(filters)
      .populate("user", "email")
      .sort({ createdAt: -1 });

    if (profiles.length === 0) {
      return res.status(200).json({
        message: "No profiles found",
        data: [],
      });
    }

    res.status(200).json({
      message: "Profiles fetched successfully",
      data: profiles,
    });
  } catch (err) {
    console.error("Error fetching filtered profiles:", err);
    res.status(500).json({
      message: "Failed to fetch profiles",
      error: err.message,
    });
  }
};

exports.viewProfile = async (req, res) => {
  try {
    const viewerId = req.user.userId;
    const { profileId } = req.params;

    const viewedProfile = await Profile.findById(profileId).populate('user');
  

    if (!viewedProfile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    viewedProfile.visitCount = (viewedProfile.visitCount || 0) + 1;
    viewedProfile.viewedBy.push({ userId: viewerId, viewedAt: new Date() });
    await viewedProfile.save();

    const viewerProfile = await Profile.findOne({ user: viewerId });

    viewerProfile.recentlyVisited = viewerProfile.recentlyVisited.filter(
      (visit) => visit.profileId.toString() !== profileId
    );

    viewerProfile.recentlyVisited.unshift({
      profileId,
      visitedAt: new Date(),
    });

    viewerProfile.recentlyVisited = viewerProfile.recentlyVisited.slice(0, 20);

    await viewerProfile.save();

    res.status(200).json({ message: "Profile viewed", profile: viewedProfile });
  } catch (err) {
    console.error("Error viewing profile:", err);
    res.status(500).json({ message: "Error viewing profile", error: err.message });
  }
};


exports.getRecentlyVisited = async (req, res) => {
  try {
    const userId = req.user.userId;
    const userProfile = await Profile.findOne({ user: userId }).populate({
      path: "recentlyVisited.profileId",
      populate: { path: "user", select: "email" }
    });

    if (!userProfile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json(userProfile.recentlyVisited);
  } catch (err) {
    console.error("Error fetching recently visited profiles:", err);
    res.status(500).json({ message: "Error fetching data", error: err.message });
  }
};


const generateHoroscopeDetails = (rashi) => {
  const horoscopeDetails = {
    rashi,
    qualities: [],
    favorable: [],
    unfavorable: [],
    luckyNumbers: [],
    luckyColors: [],
    prediction: ''
  };

  switch(rashi) {
    case 'Aries':
      horoscopeDetails.qualities = ['Energetic', 'Confident', 'Impulsive'];
      horoscopeDetails.favorable = ['Leo', 'Sagittarius', 'Libra'];
      horoscopeDetails.unfavorable = ['Capricorn', 'Cancer', 'Taurus'];
      horoscopeDetails.luckyNumbers = [1, 9, 18];
      horoscopeDetails.luckyColors = ['Red', 'Orange'];
      horoscopeDetails.prediction = 'Your natural leadership qualities will help you succeed in new ventures.';
      break;
    case 'Taurus':
      horoscopeDetails.qualities = ['Reliable', 'Patient', 'Possessive'];
      horoscopeDetails.favorable = ['Virgo', 'Capricorn', 'Cancer'];
      horoscopeDetails.unfavorable = ['Aries', 'Leo', 'Aquarius'];
      horoscopeDetails.luckyNumbers = [2, 6, 15];
      horoscopeDetails.luckyColors = ['Green', 'Pink'];
      horoscopeDetails.prediction = 'Your determination and practical approach will lead to financial stability.';
      break;
    case 'Gemini':
      horoscopeDetails.qualities = ['Adaptable', 'Curious', 'Inconsistent'];
      horoscopeDetails.favorable = ['Libra', 'Aquarius', 'Leo'];
      horoscopeDetails.unfavorable = ['Pisces', 'Virgo', 'Scorpio'];
      horoscopeDetails.luckyNumbers = [3, 12, 21];
      horoscopeDetails.luckyColors = ['Yellow', 'Light Blue'];
      horoscopeDetails.prediction = 'Your communication skills will open new opportunities in your career.';
      break;
    case 'Cancer':
      horoscopeDetails.qualities = ['Nurturing', 'Intuitive', 'Moody'];
      horoscopeDetails.favorable = ['Scorpio', 'Pisces', 'Taurus'];
      horoscopeDetails.unfavorable = ['Aries', 'Libra', 'Gemini'];
      horoscopeDetails.luckyNumbers = [4, 13, 22];
      horoscopeDetails.luckyColors = ['White', 'Silver'];
      horoscopeDetails.prediction = 'Your emotional intelligence will strengthen your relationships this year.';
      break;
    case 'Leo':
      horoscopeDetails.qualities = ['Generous', 'Proud', 'Dramatic'];
      horoscopeDetails.favorable = ['Aries', 'Sagittarius', 'Gemini'];
      horoscopeDetails.unfavorable = ['Taurus', 'Scorpio', 'Aquarius'];
      horoscopeDetails.luckyNumbers = [5, 14, 23];
      horoscopeDetails.luckyColors = ['Gold', 'Orange'];
      horoscopeDetails.prediction = 'Your charisma will attract beneficial partnerships and recognition.';
      break;
    case 'Virgo':
      horoscopeDetails.qualities = ['Analytical', 'Practical', 'Critical'];
      horoscopeDetails.favorable = ['Taurus', 'Capricorn', 'Cancer'];
      horoscopeDetails.unfavorable = ['Gemini', 'Sagittarius', 'Pisces'];
      horoscopeDetails.luckyNumbers = [6, 15, 24];
      horoscopeDetails.luckyColors = ['Green', 'Brown'];
      horoscopeDetails.prediction = 'Your attention to detail will bring success in professional endeavors.';
      break;
    case 'Libra':
      horoscopeDetails.qualities = ['Diplomatic', 'Harmonious', 'Indecisive'];
      horoscopeDetails.favorable = ['Gemini', 'Aquarius', 'Leo'];
      horoscopeDetails.unfavorable = ['Cancer', 'Capricorn', 'Aries'];
      horoscopeDetails.luckyNumbers = [7, 16, 25];
      horoscopeDetails.luckyColors = ['Pink', 'Blue'];
      horoscopeDetails.prediction = 'Your desire for balance will create harmony in your personal life.';
      break;
    case 'Scorpio':
      horoscopeDetails.qualities = ['Passionate', 'Resourceful', 'Secretive'];
      horoscopeDetails.favorable = ['Cancer', 'Pisces', 'Virgo'];
      horoscopeDetails.unfavorable = ['Leo', 'Aquarius', 'Gemini'];
      horoscopeDetails.luckyNumbers = [8, 17, 26];
      horoscopeDetails.luckyColors = ['Dark Red', 'Black'];
      horoscopeDetails.prediction = 'Your determination will help you overcome obstacles and transform your life.';
      break;
    case 'Sagittarius':
      horoscopeDetails.qualities = ['Optimistic', 'Adventurous', 'Careless'];
      horoscopeDetails.favorable = ['Aries', 'Leo', 'Libra'];
      horoscopeDetails.unfavorable = ['Virgo', 'Pisces', 'Taurus'];
      horoscopeDetails.luckyNumbers = [9, 18, 27];
      horoscopeDetails.luckyColors = ['Purple', 'Dark Blue'];
      horoscopeDetails.prediction = 'Your positive outlook will attract exciting opportunities for growth.';
      break;
    case 'Capricorn':
      horoscopeDetails.qualities = ['Disciplined', 'Responsible', 'Pessimistic'];
      horoscopeDetails.favorable = ['Taurus', 'Virgo', 'Scorpio'];
      horoscopeDetails.unfavorable = ['Aries', 'Libra', 'Cancer'];
      horoscopeDetails.luckyNumbers = [10, 19, 28];
      horoscopeDetails.luckyColors = ['Brown', 'Gray'];
      horoscopeDetails.prediction = 'Your ambition and persistence will lead to career advancement.';
      break;
    case 'Aquarius':
      horoscopeDetails.qualities = ['Independent', 'Humanitarian', 'Aloof'];
      horoscopeDetails.favorable = ['Gemini', 'Libra', 'Sagittarius'];
      horoscopeDetails.unfavorable = ['Taurus', 'Scorpio', 'Leo'];
      horoscopeDetails.luckyNumbers = [11, 20, 29];
      horoscopeDetails.luckyColors = ['Blue', 'Turquoise'];
      horoscopeDetails.prediction = 'Your innovative ideas will make a positive impact in your community.';
      break;
    case 'Pisces':
      horoscopeDetails.qualities = ['Compassionate', 'Intuitive', 'Escapist'];
      horoscopeDetails.favorable = ['Cancer', 'Scorpio', 'Capricorn'];
      horoscopeDetails.unfavorable = ['Gemini', 'Sagittarius', 'Virgo'];
      horoscopeDetails.luckyNumbers = [12, 21, 30];
      horoscopeDetails.luckyColors = ['Sea Green', 'Lavender'];
      horoscopeDetails.prediction = 'Your creativity and empathy will strengthen your relationships.';
      break;
    default:
      horoscopeDetails.prediction = 'Your path is yours to determine.';
  }

  return horoscopeDetails;
};

exports.getUserHoroscope = async (req, res) => {
  try {
    const loggedInUserId = req.user?.userId;

    if (!loggedInUserId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const profileId = req.params.profileId;

    let profile;
    if (profileId) {
      profile = await Profile.findById(profileId);
    } else {
      profile = await Profile.findOne({ user: loggedInUserId });
    }

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const rashi = profile.rashi || calculateRashi(profile.personalDetails?.dob);
    if (!rashi) {
      return res.status(400).json({ message: "Insufficient birth details" });
    }

    const horoscope = generateHoroscopeDetails(rashi);

    res.status(200).json({
      profileId: profile._id,
      rashi,
      horoscope,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to generate horoscope", error: err.message });
  }
};



exports.submitAadhaarVerification = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { aadhaarNumber } = req.body;

    if (!userId || !aadhaarNumber) {
      return res.status(400).json({
        success: false,
        message: "User ID and Aadhaar number are required",
        error: "ValidationError"
      });
    }

    const profile = await Profile.findOne({ user: userId });
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
        error: "NotFoundError"
      });
    }

    // If Aadhaar is already verified, block any changes
    if (profile.verification?.isVerified) {
      return res.status(409).json({
        success: false,
        message: "Aadhaar is already verified and cannot be changed",
        error: "AlreadyVerifiedError"
      });
    }

    // If Aadhaar is different than already submitted, check for duplicates
    if (profile.aadhaarNumber !== aadhaarNumber) {
      const aadhaarUsed = await Profile.findOne({
        aadhaarNumber,
        user: { $ne: userId }
      });

      if (aadhaarUsed) {
        return res.status(409).json({
          success: false,
          message: "This Aadhaar number is already linked to another profile",
          error: "ConflictError"
        });
      }

      // New aadhaar submitted: update it
      profile.aadhaarNumber = aadhaarNumber;
      profile.verification = {
        verificationPending: true,
        isVerified: false,
        verifiedAt: null,
        verifiedBy: null
      };
      await profile.save();

      // Trigger background verification
      setTimeout(async () => {
        const currentProfile = await Profile.findOne({ user: userId });

        if (
          currentProfile &&
          currentProfile.aadhaarNumber === aadhaarNumber &&
          currentProfile.verification.verificationPending
        ) {
          currentProfile.verification.isVerified = true;
          currentProfile.verification.verificationPending = false;
          currentProfile.verification.verifiedAt = new Date();
          currentProfile.verification.verifiedBy = "aadhaar-auto";
          await currentProfile.save();
        }
      }, 2 * 60 * 1000); // 2 minutes
    }

    // Aadhaar already set, still pending, or just re-submitted same value
    return res.status(200).json({
      success: true,
      message: "Aadhaar submitted successfully. Verification will complete in 2 minutes.",
      data: {
        aadhaarNumber: profile.aadhaarNumber,
        verificationPending: profile.verification.verificationPending,
        isVerified: profile.verification.isVerified
      }
    });

  } catch (error) {
    console.error("Aadhaar verification error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during Aadhaar submission",
      error: error.message
    });
  }
};

