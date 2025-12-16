const express = require('express');
const router = express.Router();
const userService = require('../../Services/userAccess/user');

router
    .post('/get', userService.get)
    .post('/create', userService.validate(), userService.create)
    .put('/update', userService.validate(), userService.update)
    .post('/changePassword', userService.changePassword);

module.exports = router;