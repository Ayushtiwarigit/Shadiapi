const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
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
  bio: String,
  mangalDosh: String,
  city: String,
  state: String,
  age: {
    type: Number,
    min: 21,
    max: 60,
  },
  visitCount: { type: Number, default: 0 },
  viewedBy: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      fullName: String,
      viewedAt: { type: Date, default: Date.now }
    }
  ],
  images: {
    type: [String],
    validate: {
      validator: function (arr) {
        return arr.length <= 9;
      },
      message: 'You can upload a maximum of 9 images.',
    },
    default: [],
  },
  recentlyVisited: [
    {
      profileId: { type: mongoose.Schema.Types.ObjectId, ref: "Profile" },
      visitedAt: { type: Date, default: Date.now },
    }
  ],

  // ✅ New Aadhaar field
  aadhaarNumber: {
    type: String,
    unique: true,
    sparse: true, // allows multiple nulls
  },

  // ✅ Verification object
  verification: {
    isVerified: { type: Boolean, default: false },
    verificationPending: { type: Boolean, default: false },
    verifiedAt: { type: Date },
    verifiedBy: { type: String }, // e.g., "admin", "aadhaar-auto"
  }
});

const Profile = mongoose.model('Profile', profileSchema);
module.exports = Profile;
