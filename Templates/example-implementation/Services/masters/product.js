const mm = require('../../utilities/globalModule');
const { validationResult, body } = require('express-validator');
const logger = require("../../utilities/logger");

const applicationkey = process.env.APPLICATION_KEY;

// TABLE CONFIGURATION - UPDATED FOR PRODUCT
var tableName = "product_master";
var viewTableName = "view_product_master";
var primaryKey = "ID";
var statusField = "STATUS";

// REQUEST DATA MAPPING - UPDATED FOR PRODUCT FIELDS
function reqData(req) {
    var data = {
        PRODUCT_NAME: req.body.PRODUCT_NAME,
        PRODUCT_CODE: req.body.PRODUCT_CODE,
        DESCRIPTION: req.body.DESCRIPTION,
        PRICE: req.body.PRICE,
        COST_PRICE: req.body.COST_PRICE,
        CATEGORY_ID: req.body.CATEGORY_ID,
        BRAND_ID: req.body.BRAND_ID,
        STOCK_QUANTITY: req.body.STOCK_QUANTITY || 0,
        MIN_STOCK_LEVEL: req.body.MIN_STOCK_LEVEL || 0,
        UNIT_OF_MEASURE: req.body.UNIT_OF_MEASURE,
        BARCODE: req.body.BARCODE,
        STATUS: req.body.STATUS ? '1' : '0',
        CLIENT_ID: req.body.CLIENT_ID,
    }
    return data;
}

// VALIDATION RULES - UPDATED FOR PRODUCT REQUIREMENTS
exports.validate = function () {
    return [
        body('PRODUCT_NAME', 'Product name is required').exists().notEmpty(),
        body('PRODUCT_CODE', 'Product code is required').exists().notEmpty(),
        body('PRICE', 'Price must be a valid number').isNumeric().custom((value) => {
            if (value < 0) {
                throw new Error('Price cannot be negative');
            }
            return true;
        }),
        body('CATEGORY_ID', 'Category ID is required').exists().isInt(),
        body('CLIENT_ID', 'Client ID is required').exists().isInt(),
        
        // Optional fields with validation
        body('COST_PRICE').optional().isNumeric(),
        body('STOCK_QUANTITY').optional().isInt({ min: 0 }),
        body('MIN_STOCK_LEVEL').optional().isInt({ min: 0 }),
        body('BRAND_ID').optional().isInt(),
        body('DESCRIPTION').optional(),
        body('UNIT_OF_MEASURE').optional(),
        body('BARCODE').optional(),
        body('STATUS').optional(),
        body(primaryKey).optional(),
    ]
}

// GET RECORDS WITH PAGINATION, SORTING, AND FILTERING
exports.get = (req, res) => {
    var pageIndex = req.body.pageIndex ? req.body.pageIndex : '';
    var pageSize = req.body.pageSize ? req.body.pageSize : '';
    var start = 0;
    var end = 0;

    if (pageIndex != '' && pageSize != '') {
        start = (pageIndex - 1) * pageSize;
        end = pageSize;
    }

    let sortKey = req.body.sortKey ? req.body.sortKey : primaryKey;
    let sortValue = req.body.sortValue ? req.body.sortValue : 'DESC';
    let filter = req.body.filter ? req.body.filter : '';

    let criteria = '';
    if (pageIndex === '' && pageSize === '')
        criteria = filter + " order by " + sortKey + " " + sortValue;
    else
        criteria = filter + " order by " + sortKey + " " + sortValue + " LIMIT " + start + "," + end;

    let countCriteria = filter;
    var supportKey = req.headers['supportkey'];

    try {
        mm.executeQuery('SELECT COUNT(*) as cnt FROM ' + viewTableName + ' WHERE 1 ' + countCriteria, supportKey, (error, results1) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to get products count.",
                });
            } else {
                mm.executeQuery('SELECT * FROM ' + viewTableName + ' WHERE 1 ' + criteria, supportKey, (error, results) => {
                    if (error) {
                        console.log(error);
                        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                        res.send({
                            "code": 400,
                            "message": "Failed to get product information."
                        });
                    } else {
                        res.send({
                            "code": 200,
                            "message": "Products retrieved successfully",
                            "count": results1[0].cnt,
                            "data": results
                        });
                    }
                });
            }
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// GET SINGLE RECORD BY ID
exports.getById = (req, res) => {
    var id = req.body.ID;
    var supportKey = req.headers['supportkey'];

    if (!id) {
        return res.send({
            "code": 400,
            "message": "Product ID parameter missing"
        });
    }

    try {
        mm.executeQueryData('SELECT * FROM ' + viewTableName + ' WHERE ' + primaryKey + ' = ?', [id], supportKey, (error, results) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to get product information."
                });
            } else {
                if (results.length > 0) {
                    res.send({
                        "code": 200,
                        "message": "Product retrieved successfully",
                        "data": results[0]
                    });
                } else {
                    res.send({
                        "code": 404,
                        "message": "Product not found"
                    });
                }
            }
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// CREATE NEW RECORD
exports.create = (req, res) => {
    var data = reqData(req);
    const errors = validationResult(req);
    var supportKey = req.headers['supportkey'];

    if (!errors.isEmpty()) {
        console.log(errors);
        return res.send({
            "code": 422,
            "message": errors.errors
        });
    }

    try {
        // Check for duplicates - product code should be unique
        var checkDuplicateQuery = 'SELECT * FROM ' + tableName + ' WHERE PRODUCT_CODE = ? AND CLIENT_ID = ?';
        mm.executeQueryData(checkDuplicateQuery, [data.PRODUCT_CODE, data.CLIENT_ID], supportKey, (error, duplicateResults) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check for duplicate product code."
                });
            }

            if (duplicateResults.length > 0) {
                return res.send({
                    "code": 409,
                    "message": "Product with this code already exists."
                });
            }

            // Insert new product
            mm.executeQueryData('INSERT INTO ' + tableName + ' SET ?', data, supportKey, (error, results) => {
                if (error) {
                    console.log(error);
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    res.send({
                        "code": 400,
                        "message": "Failed to save product information..."
                    });
                } else {
                    console.log(results);
                    res.send({
                        "code": 200,
                        "message": "Product information saved successfully...",
                        "insertId": results.insertId
                    });
                }
            });
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// UPDATE EXISTING RECORD
exports.update = (req, res) => {
    const errors = validationResult(req);
    var data = reqData(req);
    var supportKey = req.headers['supportkey'];
    var recordId = req.body[primaryKey];

    if (!recordId) {
        return res.send({
            "code": 400,
            "message": "Product ID parameter missing for update operation"
        });
    }

    var systemDate = mm.getSystemDate();
    var setData = "";
    var recordData = [];
    
    Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== null) {
            setData += `${key} = ?, `;
            recordData.push(data[key]);
        }
    });

    if (!errors.isEmpty()) {
        console.log(errors);
        return res.send({
            "code": 422,
            "message": errors.errors
        });
    }

    try {
        // Check if product exists
        mm.executeQueryData('SELECT * FROM ' + tableName + ' WHERE ' + primaryKey + ' = ?', [recordId], supportKey, (error, existingRecord) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check existing product."
                });
            }

            if (existingRecord.length === 0) {
                return res.send({
                    "code": 404,
                    "message": "Product not found"
                });
            }

            // Update product
            var updateQuery = `UPDATE ${tableName} SET ${setData} CREATED_MODIFIED_DATE = ? WHERE ${primaryKey} = ?`;
            recordData.push(systemDate, recordId);

            mm.executeQueryData(updateQuery, recordData, supportKey, (error, results) => {
                if (error) {
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    console.log(error);
                    res.send({
                        "code": 400,
                        "message": "Failed to update product information."
                    });
                } else {
                    console.log(results);
                    res.send({
                        "code": 200,
                        "message": "Product information updated successfully...",
                    });
                }
            });
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// DELETE RECORD (SOFT DELETE)
exports.delete = (req, res) => {
    var recordId = req.body[primaryKey];
    var supportKey = req.headers['supportkey'];

    if (!recordId) {
        return res.send({
            "code": 400,
            "message": "Product ID parameter missing"
        });
    }

    try {
        mm.executeQueryData('SELECT * FROM ' + tableName + ' WHERE ' + primaryKey + ' = ?', [recordId], supportKey, (error, existingRecord) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check existing product."
                });
            }

            if (existingRecord.length === 0) {
                return res.send({
                    "code": 404,
                    "message": "Product not found"
                });
            }

            var systemDate = mm.getSystemDate();
            mm.executeQueryData(`UPDATE ${tableName} SET ${statusField} = '0', CREATED_MODIFIED_DATE = ? WHERE ${primaryKey} = ?`, 
                [systemDate, recordId], supportKey, (error, results) => {
                if (error) {
                    console.log(error);
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    res.send({
                        "code": 400,
                        "message": "Failed to delete product."
                    });
                } else {
                    res.send({
                        "code": 200,
                        "message": "Product deleted successfully...",
                    });
                }
            });
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// TOGGLE STATUS
exports.toggleStatus = (req, res) => {
    var recordId = req.body[primaryKey];
    var newStatus = req.body.STATUS ? '1' : '0';
    var supportKey = req.headers['supportkey'];

    if (!recordId) {
        return res.send({
            "code": 400,
            "message": "Product ID parameter missing"
        });
    }

    try {
        mm.executeQueryData('SELECT * FROM ' + tableName + ' WHERE ' + primaryKey + ' = ?', [recordId], supportKey, (error, existingRecord) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check existing product."
                });
            }

            if (existingRecord.length === 0) {
                return res.send({
                    "code": 404,
                    "message": "Product not found"
                });
            }

            var systemDate = mm.getSystemDate();
            mm.executeQueryData(`UPDATE ${tableName} SET ${statusField} = ?, CREATED_MODIFIED_DATE = ? WHERE ${primaryKey} = ?`, 
                [newStatus, systemDate, recordId], supportKey, (error, results) => {
                if (error) {
                    console.log(error);
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    res.send({
                        "code": 400,
                        "message": "Failed to update product status."
                    });
                } else {
                    var statusText = newStatus === '1' ? 'activated' : 'deactivated';
                    res.send({
                        "code": 200,
                        "message": `Product ${statusText} successfully...`,
                    });
                }
            });
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// CUSTOM METHODS FOR PRODUCT-SPECIFIC OPERATIONS

// GET PRODUCTS BY CATEGORY
exports.getByCategory = (req, res) => {
    var categoryId = req.body.CATEGORY_ID;
    var supportKey = req.headers['supportkey'];

    if (!categoryId) {
        return res.send({
            "code": 400,
            "message": "Category ID parameter missing"
        });
    }

    try {
        mm.executeQueryData('SELECT * FROM ' + viewTableName + ' WHERE CATEGORY_ID = ? AND STATUS = "1"', [categoryId], supportKey, (error, results) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to get products by category."
                });
            } else {
                res.send({
                    "code": 200,
                    "message": "Products retrieved successfully",
                    "data": results
                });
            }
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// UPDATE STOCK QUANTITY
exports.updateStock = (req, res) => {
    var productId = req.body.ID;
    var newStock = req.body.STOCK_QUANTITY;
    var supportKey = req.headers['supportkey'];

    if (!productId || newStock === undefined) {
        return res.send({
            "code": 400,
            "message": "Product ID and Stock Quantity parameters required"
        });
    }

    if (newStock < 0) {
        return res.send({
            "code": 400,
            "message": "Stock quantity cannot be negative"
        });
    }

    try {
        var systemDate = mm.getSystemDate();
        mm.executeQueryData(`UPDATE ${tableName} SET STOCK_QUANTITY = ?, CREATED_MODIFIED_DATE = ? WHERE ${primaryKey} = ?`, 
            [newStock, systemDate, productId], supportKey, (error, results) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to update stock quantity."
                });
            } else {
                if (results.affectedRows > 0) {
                    res.send({
                        "code": 200,
                        "message": "Stock quantity updated successfully...",
                    });
                } else {
                    res.send({
                        "code": 404,
                        "message": "Product not found"
                    });
                }
            }
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}

// GET OUT OF STOCK PRODUCTS
exports.getOutOfStock = (req, res) => {
    var supportKey = req.headers['supportkey'];
    var clientId = req.body.CLIENT_ID;

    if (!clientId) {
        return res.send({
            "code": 400,
            "message": "Client ID parameter missing"
        });
    }

    try {
        var query = `SELECT * FROM ${viewTableName} WHERE (STOCK_QUANTITY <= MIN_STOCK_LEVEL OR STOCK_QUANTITY = 0) AND STATUS = '1' AND CLIENT_ID = ?`;
        mm.executeQueryData(query, [clientId], supportKey, (error, results) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to get out of stock products."
                });
            } else {
                res.send({
                    "code": 200,
                    "message": "Out of stock products retrieved successfully",
                    "data": results
                });
            }
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 500,
            "message": "Internal server error"
        });
    }
}