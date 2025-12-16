const mm = require('../../utilities/globalModule');
const { validationResult, body } = require('express-validator');
const logger = require("../../utilities/logger");

const applicationkey = process.env.APPLICATION_KEY;

// TABLE CONFIGURATION - UPDATE THESE VALUES
var tableName = "[TABLE_NAME]";                    // e.g., "product_master", "category_master"
var viewTableName = "view_" + tableName;           // e.g., "view_product_master"
var primaryKey = "ID";                              // Primary key field name
var statusField = "STATUS";                        // Status field name (for soft delete/toggle)

// REQUEST DATA MAPPING - UPDATE THESE FIELDS
function reqData(req) {
    var data = {
        // UPDATE THESE FIELDS ACCORDING TO YOUR TABLE STRUCTURE
        NAME: req.body.NAME,                        // Example field
        DESCRIPTION: req.body.DESCRIPTION,          // Example field
        SHORT_CODE: req.body.SHORT_CODE,            // Example field
        STATUS: req.body.STATUS ? '1' : '0',        // Status field (boolean to string)
        CLIENT_ID: req.body.CLIENT_ID,              // Client ID (if multi-tenant)
        
        // ADD MORE FIELDS AS NEEDED
        // FIELD_NAME: req.body.FIELD_NAME,
        // ANOTHER_FIELD: req.body.ANOTHER_FIELD,
    }
    return data;
}

// VALIDATION RULES - UPDATE THESE ACCORDING TO YOUR REQUIREMENTS
exports.validate = function () {
    return [
        // UPDATE THESE VALIDATION RULES
        body('NAME', 'Name parameter missing').exists().notEmpty(),
        body('SHORT_CODE', 'Short code parameter missing').exists().notEmpty(),
        body('CLIENT_ID', 'Client ID parameter missing').exists().notEmpty(),
        
        // OPTIONAL FIELDS
        body('DESCRIPTION').optional(),
        body('STATUS').optional(),
        body(primaryKey).optional(), // For update operations
        
        // ADD MORE VALIDATION RULES AS NEEDED
        // body('FIELD_NAME', 'Field name parameter missing').exists().notEmpty(),
    ]
}

// GET RECORDS WITH PAGINATION, SORTING, AND FILTERING
exports.get = (req, res) => {
    var pageIndex = req.body.pageIndex ? req.body.pageIndex : '';
    var pageSize = req.body.pageSize ? req.body.pageSize : '';
    var start = 0;
    var end = 0;

    console.log(pageIndex + " " + pageSize);
    if (pageIndex != '' && pageSize != '') {
        start = (pageIndex - 1) * pageSize;
        end = pageSize;
        console.log(start + " " + end);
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
        // Get total count
        mm.executeQuery('SELECT COUNT(*) as cnt FROM ' + viewTableName + ' WHERE 1 ' + countCriteria, supportKey, (error, results1) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to get records count.",
                });
            } else {
                // Get actual records
                mm.executeQuery('SELECT * FROM ' + viewTableName + ' WHERE 1 ' + criteria, supportKey, (error, results) => {
                    if (error) {
                        console.log(error);
                        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                        res.send({
                            "code": 400,
                            "message": "Failed to get records information."
                        });
                    } else {
                        res.send({
                            "code": 200,
                            "message": "Records retrieved successfully",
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
            "message": "ID parameter missing"
        });
    }

    try {
        mm.executeQueryData('SELECT * FROM ' + viewTableName + ' WHERE ' + primaryKey + ' = ?', [id], supportKey, (error, results) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to get record information."
                });
            } else {
                if (results.length > 0) {
                    res.send({
                        "code": 200,
                        "message": "Record retrieved successfully",
                        "data": results[0]
                    });
                } else {
                    res.send({
                        "code": 404,
                        "message": "Record not found"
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
        // Check for duplicates (optional - customize based on your needs)
        var checkDuplicateQuery = 'SELECT * FROM ' + tableName + ' WHERE NAME = ? AND CLIENT_ID = ?';
        mm.executeQueryData(checkDuplicateQuery, [data.NAME, data.CLIENT_ID], supportKey, (error, duplicateResults) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check for duplicates."
                });
            }

            if (duplicateResults.length > 0) {
                return res.send({
                    "code": 409,
                    "message": "Record with this name already exists."
                });
            }

            // Insert new record
            mm.executeQueryData('INSERT INTO ' + tableName + ' SET ?', data, supportKey, (error, results) => {
                if (error) {
                    console.log(error);
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    res.send({
                        "code": 400,
                        "message": "Failed to save record information..."
                    });
                } else {
                    console.log(results);
                    res.send({
                        "code": 200,
                        "message": "Record information saved successfully...",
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
            "message": primaryKey + " parameter missing for update operation"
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
        // Check if record exists
        mm.executeQueryData('SELECT * FROM ' + tableName + ' WHERE ' + primaryKey + ' = ?', [recordId], supportKey, (error, existingRecord) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check existing record."
                });
            }

            if (existingRecord.length === 0) {
                return res.send({
                    "code": 404,
                    "message": "Record not found"
                });
            }

            // Update record
            var updateQuery = `UPDATE ${tableName} SET ${setData} CREATED_MODIFIED_DATE = ? WHERE ${primaryKey} = ?`;
            recordData.push(systemDate, recordId);

            mm.executeQueryData(updateQuery, recordData, supportKey, (error, results) => {
                if (error) {
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    console.log(error);
                    res.send({
                        "code": 400,
                        "message": "Failed to update record information."
                    });
                } else {
                    console.log(results);
                    res.send({
                        "code": 200,
                        "message": "Record information updated successfully...",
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

// DELETE RECORD (SOFT DELETE - SETS STATUS TO 0)
exports.delete = (req, res) => {
    var recordId = req.body[primaryKey];
    var supportKey = req.headers['supportkey'];

    if (!recordId) {
        return res.send({
            "code": 400,
            "message": primaryKey + " parameter missing"
        });
    }

    try {
        // Check if record exists
        mm.executeQueryData('SELECT * FROM ' + tableName + ' WHERE ' + primaryKey + ' = ?', [recordId], supportKey, (error, existingRecord) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check existing record."
                });
            }

            if (existingRecord.length === 0) {
                return res.send({
                    "code": 404,
                    "message": "Record not found"
                });
            }

            // Soft delete - set status to 0
            var systemDate = mm.getSystemDate();
            mm.executeQueryData(`UPDATE ${tableName} SET ${statusField} = '0', CREATED_MODIFIED_DATE = ? WHERE ${primaryKey} = ?`, 
                [systemDate, recordId], supportKey, (error, results) => {
                if (error) {
                    console.log(error);
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    res.send({
                        "code": 400,
                        "message": "Failed to delete record."
                    });
                } else {
                    res.send({
                        "code": 200,
                        "message": "Record deleted successfully...",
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

// TOGGLE STATUS (ACTIVATE/DEACTIVATE)
exports.toggleStatus = (req, res) => {
    var recordId = req.body[primaryKey];
    var newStatus = req.body.STATUS ? '1' : '0';
    var supportKey = req.headers['supportkey'];

    if (!recordId) {
        return res.send({
            "code": 400,
            "message": primaryKey + " parameter missing"
        });
    }

    try {
        // Check if record exists
        mm.executeQueryData('SELECT * FROM ' + tableName + ' WHERE ' + primaryKey + ' = ?', [recordId], supportKey, (error, existingRecord) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                return res.send({
                    "code": 400,
                    "message": "Failed to check existing record."
                });
            }

            if (existingRecord.length === 0) {
                return res.send({
                    "code": 404,
                    "message": "Record not found"
                });
            }

            // Update status
            var systemDate = mm.getSystemDate();
            mm.executeQueryData(`UPDATE ${tableName} SET ${statusField} = ?, CREATED_MODIFIED_DATE = ? WHERE ${primaryKey} = ?`, 
                [newStatus, systemDate, recordId], supportKey, (error, results) => {
                if (error) {
                    console.log(error);
                    logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                    res.send({
                        "code": 400,
                        "message": "Failed to update record status."
                    });
                } else {
                    var statusText = newStatus === '1' ? 'activated' : 'deactivated';
                    res.send({
                        "code": 200,
                        "message": `Record ${statusText} successfully...`,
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

/*
USAGE INSTRUCTIONS:
1. Copy this file to your desired service location
2. Rename the file (e.g., product.js, category.js, etc.)
3. Update the TABLE CONFIGURATION section:
   - tableName: Your actual table name
   - viewTableName: Your view name (if different from "view_" + tableName)
   - primaryKey: Your primary key field name (if different from "ID")
   - statusField: Your status field name (if different from "STATUS")

4. Update the reqData() function:
   - Add/remove fields according to your table structure
   - Update field mappings

5. Update the validate() function:
   - Add/remove validation rules according to your requirements
   - Update field names and validation messages

6. Customize business logic as needed:
   - Modify duplicate check logic in create()
   - Add custom validation logic
   - Update error messages

Example Usage:
- File: Services/masters/product.js
- tableName = "product_master"
- Update reqData() with product-specific fields
- Update validation rules for product fields
*/