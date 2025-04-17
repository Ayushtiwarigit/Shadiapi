

const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Signup controller method
exports.signup = async (req, res) => {
  const { fullName, email, password, confirmPassword } = req.body;

  // Validate input fields
  if (!fullName || !email || !password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
      error: true,
    });
  }

  // Check if passwords match
  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match",
      error: true,
    });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
        error: true,
      });
    }

    // Create a new user
    const newUser = new User({
      fullName,
      email,
      password,
    });

    await newUser.save();

    // Generate JWT token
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

// Login controller method
exports.login = async (req, res) => {
  const { email, password } = req.body;

  // Validate input fields
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
      error: true,
    });
  }

  try {
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found",
        error: true,
      });
    }

    // Log the hashed password from the database
    console.log('Stored hashed password:', user.password); // Debugging log

    // Log the password received from the request
    console.log('Received password:', password); // Debugging log

    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match result:', isMatch); // Debugging log

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
        error: true,
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "30d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      error: false,
      token,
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

// Get current user controller method
exports.getMe = async (req, res) => {
  try {
    // Find user by ID and exclude password field
    const user = await User.findById(req.user.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
        error: true,
      });
    }

    res.status(200).json({
      success: true,
      message: "User details fetched successfully",
      error: false,
      user,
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

