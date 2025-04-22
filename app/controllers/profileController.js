const Profile = require("../models/profile");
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
        const personal =
          typeof req.body[key] === "string"
            ? JSON.parse(req.body[key])
            : req.body[key];

        for (const field in personal) {
          updateFields[`personalDetails.${field}`] = personal[field];
        }
      } else if (key === "lifestyle") {
        const lifestyleArray =
          typeof req.body[key] === "string"
            ? JSON.parse(req.body[key])
            : req.body[key];

        updateFields["lifestyle"] = lifestyleArray;
      } else {
        // Handles bio, mangalDosh, city, state and all other flat fields
        updateFields[key] = req.body[key];
      }
    }

    // Handle profile photo upload if present
    if (req.convertedFiles && req.convertedFiles["profilePhoto"]) {
      updateFields.profilePhoto = req.convertedFiles["profilePhoto"][0];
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

    // Apply additional filters based on query parameters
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

    // Check for state and city filters in the request query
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

    // Fetch profiles that match the filters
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

    // Fetch the logged-in user's profile
    const myProfile = await Profile.findOne({ user: loggedInUserId });

    if (!myProfile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const { city, state, location } = myProfile;

    if (!location || !location.coordinates) {
      return res.status(400).json({ message: "User location not available" });
    }

    const [longitude, latitude] = location.coordinates;
    const maxDistance = 1000000; // 1000 km in meters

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

    res.status(200).json(profiles);
  } catch (err) {
    console.error("Error fetching nearby profiles:", err);
    res.status(500).json({ message: "Failed to fetch nearby profiles", error: err.message });
  }
};


exports.getProfileById = async (req, res) => {
  try {
    const profileId = req.params.id;

    // Check if ID is present
    if (!profileId) {
      return res.status(400).json({ message: "Profile ID is required" });
    }

    // Check if ID is valid MongoDB ObjectId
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
    res.status(500).json({ message: "Failed to fetch profile", error: err.message });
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

    // Define the opposite gender based on the logged-in user's gender
    const oppositeGender =
      currentUserProfile.gender === "male" ? "female" : "male";

    // Initialize the filters object
    const filters = {
      gender: oppositeGender,
      user: { $ne: loggedInUserId },
    };

    // Search by name (first name)
    if (req.query.name) {
      filters["personalDetails.firstName"] = {
        $regex: req.query.name,
        $options: "i", // Case-insensitive
      };
    }

    // Search by profile ID
    if (req.query.id) {
      filters["_id"] = req.query.id;
    }

    // Fetch matching profiles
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



















// exports.updateExtraProfileInfo = async (req, res) => {
//   try {
//     const userId = req.user?.userId;

//     if (!userId) {
//       return res.status(401).json({ message: "Unauthorized" });
//     }

//     const profile = await Profile.findOne({ user: userId });

//     if (!profile) {
//       return res.status(404).json({ message: "Profile not found" });
//     }

//     const {
//       mangalDosh,
//       city,
//       state,
//       bio,
//       birthPlace,
//       diet,
//       bloodGroup,
//     } = req.body;

//     if (mangalDosh !== undefined) profile.mangalDosh = mangalDosh;
//     if (city !== undefined) profile.city = city;
//     if (state !== undefined) profile.state = state;
//     if (bio !== undefined) profile.bio = bio;
//     if (birthPlace !== undefined) profile.birthPlace = birthPlace;
//     if (diet !== undefined) profile.diet = diet;
//     if (bloodGroup !== undefined) profile.bloodGroup = bloodGroup;

//     await profile.save();

//     res.status(200).json({ message: "Extra profile info updated", profile });
//   } catch (err) {
//     console.error("Error updating extra profile info:", err);
//     res
//       .status(500)
//       .json({ message: "Failed to update extra info", error: err.message });
//   }
// };
