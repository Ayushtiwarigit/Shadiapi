const Profile = require('../models/profile');
const { profileValidator } = require('../validators/profileValidator');

// Create a new profile
exports.createProfile = async (req, res) => {
  try {
    console.log('Request body:', req.body);  // Log the request body
    console.log('Authenticated user:', req.user);  // Log the authenticated user from the token

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: 'Unauthorized, user not found' });
    }

    let profileData = { ...req.body }; // Ensure profileData is initialized correctly

    // Associate the profile with the authenticated user using req.user.userId
    profileData.user = req.user.userId.toString();  // Ensure userId is a string

    // Parse any stringified JSON fields if necessary (personalDetails, lifestyle, etc.)
    if (typeof profileData.personalDetails === 'string') {
      profileData.personalDetails = JSON.parse(profileData.personalDetails);
    }
    if (typeof profileData.lifestyle === 'string') {
      profileData.lifestyle = JSON.parse(profileData.lifestyle);
    }

    // If there's a profile photo uploaded, add it to the profile data
    if (req.convertedFiles && req.convertedFiles['profilePhoto']) {
      profileData.profilePhoto = req.convertedFiles['profilePhoto'][0];
    }

    // Validate the profile data using Joi schema
    const { error } = profileValidator.validate(profileData);
    if (error) {
      return res.status(400).json({ message: 'Validation error', error: error.details[0].message });
    }

    // Create and save the profile
    const profile = new Profile(profileData);
    await profile.save();

    // Send success response with the created profile
    res.status(201).json({ message: 'Profile created successfully', profile });
  } catch (err) {
    console.error('Error creating profile:', err);
    res.status(500).json({ message: 'Failed to create profile', error: err.message });
  }
};

// Get the profile of the logged-in user
exports.getProfile = async (req, res) => {
  try {
    // Ensure req.user is set (authenticated user)
    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: 'Unauthorized, user not found' });
    }

    // Fetch the profile of the logged-in user using req.user.userId
    const profile = await Profile.findOne({ user: req.user.userId });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.status(200).json(profile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile', details: error.message });
  }
};
