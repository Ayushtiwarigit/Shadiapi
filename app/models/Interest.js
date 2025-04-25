const mongoose = require("mongoose");

const interestSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: "Profile", required: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: "Profile", required: true },
    type: { type: String, enum: ["interest", "chat"], required: true },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Interest", interestSchema);
