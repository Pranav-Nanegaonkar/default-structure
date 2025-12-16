const express = require('express');
const router = express.Router();
const departmentService = require('../../Services/masters/department');

router
    .post('/get', departmentService.get)
    .post('/create', departmentService.validate(), departmentService.create)
    .put('/update', departmentService.validate(), departmentService.update);

module.exports = router;