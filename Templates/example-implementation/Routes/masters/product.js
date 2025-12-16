const express = require('express');
const router = express.Router();
const productService = require('../../Services/masters/product');

router
    .post('/get', productService.get)
    .post('/create', productService.validate(), productService.create)
    .put('/update', productService.validate(), productService.update)
    .delete('/delete', productService.delete)
    .post('/getById', productService.getById)
    .put('/toggleStatus', productService.toggleStatus)
    
    // Custom endpoints specific to products
    .post('/getByCategory', productService.getByCategory)
    .post('/updateStock', productService.updateStock)
    .post('/getOutOfStock', productService.getOutOfStock);

module.exports = router;