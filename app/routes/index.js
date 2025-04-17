const authRoutes = require("../routes/auth");
const profileRoutes =require("../routes/profileRoutes")

module.exports = (app) => {
  app.use("/api/user", authRoutes);
  app.use("/api/profile",profileRoutes);
  
};
