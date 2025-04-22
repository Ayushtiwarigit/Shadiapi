const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    email: String,
    phoneNumber: String,
    profileType: String,
    gender: String,
    personalDetails: {
      firstName: String,
      lastName: String,
      dob: String, // Store DOB as a string or Date
    },
    religion: String,
    community: String,
    livingCountry: String,
    height: String,
    education: String,
    profession: String,
    income: String,
    familyIncome: String,
    familyType: String,
    fatherOccupation: String,
    motherOccupation: String,
    siblings: String,
    profilePhoto: String,
    videoIntro: String,
    lifestyle: [String],
    otherInterest: String,
    birthTime: String,
    rashi: String,
    bio: String,
    mangalDosh: String,
    city: String,
    state: String,

    // Location field with geospatial data
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true,
      },
    },

    // Age field
    age: {
      type: Number,
      required: true,
      min: 21,   // Minimum age is 21
      max: 60,   // Maximum age is 60
    },
  }
);

profileSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Profile", profileSchema);
