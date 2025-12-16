const express = require('express');
const router = express.Router();
const reportsService = require('../../Services/reports/reports');

router
    .post('/get', reportsService.get)
    .post('/generate', reportsService.generate);

module.exports = router;