const mm = require('../../utilities/globalModule');
const { validationResult, body } = require('express-validator');
const logger = require("../../utilities/logger");

const applicationkey = process.env.APPLICATION_KEY;

exports.get = (req, res) => {
    var supportKey = req.headers['supportkey'];
    var reportType = req.body.reportType;
    var startDate = req.body.startDate;
    var endDate = req.body.endDate;

    try {
        // Add your report generation logic here
        var query = "SELECT * FROM your_report_table WHERE 1=1";
        
        if (startDate && endDate) {
            query += ` AND DATE(created_date) BETWEEN '${startDate}' AND '${endDate}'`;
        }
        
        mm.executeQuery(query, supportKey, (error, results) => {
            if (error) {
                console.log(error);
                logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
                res.send({
                    "code": 400,
                    "message": "Failed to generate report."
                });
            } else {
                res.send({
                    "code": 200,
                    "message": "Report generated successfully",
                    "data": results
                });
            }
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
    }
}

exports.generate = (req, res) => {
    var supportKey = req.headers['supportkey'];
    
    try {
        // Add your custom report generation logic here
        res.send({
            "code": 200,
            "message": "Custom report generated successfully",
            "data": []
        });
    } catch (error) {
        logger.error(supportKey + ' ' + req.method + " " + req.url + ' ' + JSON.stringify(error), applicationkey);
        console.log(error);
        res.send({
            "code": 400,
            "message": "Failed to generate custom report."
        });
    }
}