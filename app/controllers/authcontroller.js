const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Profile = require("../models/profile");

exports.signup = async (req, res) => {
  const { fullName, email, password, confirmPassword } = req.body;

  if (!fullName || !email || !password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
      error: true,
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match",
      error: true,
    });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
        error: true,
      });
    }

    const newUser = new User({
      fullName,
      email,
      password,
    });

    await newUser.save();

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "30d" }
    );

    res.status(201).json({
      success: true,
      message: "Signup successful",
      error: false,
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: true,
    });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      success: false,
      message: "Email and password are required",
      error: true,
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
        error: true,
      });
    }

    // console.log("Stored hashed password:", user.password);
    // console.log("Received password:", password);

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Password match result:", isMatch);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
        error: true,
      });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "30d" }
    );

    const profile = await Profile.findOne({ user: user._id });

    let isFulfilled = false;
    if (
      profile &&
      profile.personalDetails?.firstName &&
      profile.personalDetails?.dob &&
      profile.gender &&
      profile.education &&
      profile.profession
    ) {
      isFulfilled = true;
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      error: false,
      token,
      isFulfilled,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: true,
      message: "Something went wrong",
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        error: true,
      });
    }

    const profile = await Profile.findOne({ user: req.user.userId });

    res.status(200).json({
      success: true,
      message: "User details fetched successfully",
      error: false,
      user,
      profile, // include profile here
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: true,
      message: "Something went wrong",
    });
  }
};
