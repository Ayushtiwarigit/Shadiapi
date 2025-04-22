const authRoutes = require("../routes/auth");
const profileRoutes =require("../routes/profileRoutes");
const chatRoutes =require("../routes/chatRoutes")

module.exports = (app) => {
  app.use("/api/user", authRoutes);
  app.use("/api/profile",profileRoutes);
  app.use("/api/chat",chatRoutes);
  
};
