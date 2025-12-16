const express = require("express");
const router = express.Router();
const globalService = require("../Services/global");

router
  // Public routes (no authentication required)
  .post("/user/login", require("../Services/userAccess/user").login)
  .post("/user/changePassword", require("../Services/userAccess/user").changePassword)

  // Authentication middleware
  .use("*", globalService.checkAuth)
  .use("/api", globalService.checkToken)

  // User Access Routes
  .use("/api/user", require("./userAccess/user"))
  .use("/api/role", require("./userAccess/role"))

  // Master Data Routes
  .use("/api/department", require("./masters/department"))
  .use("/api/designation", require("./masters/designation"))

  // File upload route
  .post("/api/upload/:folderName", globalService.uploadFiles)

  // Reports Routes
  .use("/api/reports", require("./reports/reports"));

module.exports = router;