const express = require('express');
const router = express.Router();
const templateService = require('../../Services/[MODULE_FOLDER]/[SERVICE_NAME]');

router
    .post('/get', templateService.get)
    .post('/create', templateService.validate(), templateService.create)
    .put('/update', templateService.validate(), templateService.update)
    .delete('/delete', templateService.delete)
    .post('/getById', templateService.getById)
    .put('/toggleStatus', templateService.toggleStatus);

module.exports = router;

/*
USAGE INSTRUCTIONS:
1. Copy this file to your desired route location
2. Rename the file (e.g., product.js, category.js, etc.)
3. Replace [MODULE_FOLDER] with your module folder name (e.g., masters, userAccess, etc.)
4. Replace [SERVICE_NAME] with your service file name (e.g., product, category, etc.)
5. Update the require path to match your service location

Example:
- File: Routes/masters/product.js
- Replace: require('../../Services/masters/product');
*/