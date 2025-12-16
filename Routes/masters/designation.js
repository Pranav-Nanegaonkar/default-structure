const express = require('express');
const router = express.Router();
const designationService = require('../../Services/masters/designation');

router
    .post('/get', designationService.get)
    .post('/create', designationService.validate(), designationService.create)
    .put('/update', designationService.validate(), designationService.update);

module.exports = router;