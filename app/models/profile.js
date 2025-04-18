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
      dob: String,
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
  },
  { timestamps: true }
);

module.exports = mongoose.model("Profile", profileSchema);
