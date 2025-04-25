const express = require("express");
const app = express();
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const path = require("path");
const { connectDB } = require("./app/dbconfig/dbconfig");

dotenv.config();
connectDB();

// Middleware
app.use(
  cors({
    origin: ["http://192.168.0.210:5173", "http://localhost:5173"],
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
  })
);

// Use body-parser middleware to parse JSON and URL-encoded data
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from the 'uploads' directory
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Register routes
require("./app/routes/index")(app);
require("./app/routes/media")(app); // Ensure this route is included if needed

app.get("/", (req, res) => {
  res.send("Hello Backend");
});

const host = process.env.HOST;
const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`🚀 Server is running at http://${host}:${port}`);
});
