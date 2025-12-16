const express = require("express");
const app = express();
exports.jwt = require("jsonwebtoken");
const helmet = require("helmet");
exports.dotenv = require("dotenv").config();
exports.applicationkey = process.env.APPLICATION_KEY;
const port = process.env.PORT || 3000;
const hostname = process.env.HOST_NAME || 'localhost';
const path = require("path");
const cors = require("cors");
const http = require("http");
const server = http.createServer(app);

// Import routes
const globalRoutes = require("./Routes/global");
var bodyParser = require("body-parser");

// Middleware setup
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));
app.use(bodyParser.json({ limit: "50mb", extended: true }));
app.use("/static", express.static(path.join(__dirname, "uploads")));
app.use("/", express.static(path.join(__dirname, "public")));
app.use(cors());

// Global middleware for logging and request tracking
app.use("/", function timeLog(req, res, next) {
  var deviceid = req.headers["deviceid"];
  var supportKey = req.headers["supportkey"];
  var applicationkey = req.headers["applicationkey"];

  console.log(
    "Requested Method:",
    req.method,
    req.url,
    "Public IP:",
    req.connection.remoteAddress,
    "Support Key:",
    supportKey
  );
  next();
});

app.use(helmet());
app.use("/", globalRoutes);

// Start server
server.listen(port, hostname, () => {
  console.log(`Server listening on: ${hostname}:${port}`);
});