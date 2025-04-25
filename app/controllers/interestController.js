const Interest = require("../models/Interest");
const Profile = require("../models/profile");
const Notification = require("../models/Notification");

exports.sendRequest = async (req, res) => {
  try {
    const { toProfileId, type } = req.body;

    if (!toProfileId || !["interest", "chat"].includes(type)) {
      return res.status(400).json({ message: "Invalid request data" });
    }

    const fromProfile = await Profile.findOne({ user: req.user.userId });
    if (!fromProfile) {
      return res.status(404).json({ message: "Sender profile not found" });
    }

    const alreadySent = await Interest.findOne({
      from: fromProfile._id,
      to: toProfileId,
      type,
    });

    if (alreadySent) {
      return res.status(200).json({ message: "Request already sent" });
    }

    const newRequest = new Interest({
      from: fromProfile._id,
      to: toProfileId,
      type,
    });

    await newRequest.save();

    const firstName = fromProfile?.personalDetails?.firstName || '';
    const lastName = fromProfile?.personalDetails?.lastName || '';
    const fromProfileName = `${firstName} ${lastName}`.trim() || "Someone";

    const toProfile = await Profile.findById(toProfileId);
    if (!toProfile) {
      return res.status(404).json({ message: "Recipient profile not found" });
    }

    const receiverUserId = toProfile.user;

    console.log("Sending Notification to User ID:", receiverUserId);

    const notification = new Notification({
      user: receiverUserId, 
      message: `${fromProfileName} sent you a ${type} request`,
      type,
      link: `/profile/${fromProfile._id}`,
    });

    await notification.save();

    return res.status(201).json({ message: `${type} request sent`, request: newRequest });
  } catch (err) {
    console.error("Error sending request:", err);
    return res.status(500).json({ message: "Failed to send request" });
  }
};
