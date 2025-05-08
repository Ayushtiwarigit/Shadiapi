const authRoutes = require("../routes/auth");
const profileRoutes =require("../routes/profileRoutes");
const chatRoutes =require("../routes/chatRoutes")
const notificationRoutes = require("../routes/notificationRoutes");
const interestRoutes = require("../routes/interestRoutes");
module.exports = (app) => {
  app.use("/api/user", authRoutes);
  app.use("/api/profile",profileRoutes);
  app.use("/api/chat",chatRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/interests", interestRoutes);

};


