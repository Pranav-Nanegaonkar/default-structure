const { verify } = require('jsonwebtoken');
const formidable = require('formidable');
const path = require('path');
const fs = require('fs');
const mm = require('../utilities/globalModule');
const logger = require('../utilities/logger');

exports.checkAuth = (req, res, next) => {
    try {
        var apikey = req.headers['apikey'];
        if (apikey == process.env.APIKEY) {
            next();
        } else {
            res.send({
                "code": 300,
                "message": "Access Denied...!"
            });
        }
    } catch (error) {
        console.log(error);
        res.send({
            "code": 400,
            "message": "Server not found..."
        });
    }
}

exports.checkToken = (req, res, next) => {
    let bearerHeader = req.headers['token'];
    if (typeof bearerHeader !== 'undefined') {
        verify(bearerHeader, process.env.SECRET, (err, decode) => {
            if (err) {
                res.send({
                    'code': 400,
                    'message': 'Invalid token'
                });
            } else {
                next();
            }
        });
    } else {
        res.send({
            'code': 400,
            'message': 'Access Denied...!'
        });
    }
}

exports.uploadFiles = function (req, res) {
    console.log("Upload called");
    var folderName = req.params['folderName'];
    var form = new formidable.IncomingForm();
    
    form.parse(req, function (err, fields, files) {
        var oldPath = files.Image.filepath;
        var newPath = path.join(__dirname, '../uploads/') + folderName + '/' + files.Image.originalFilename;
        var rawData = fs.readFileSync(oldPath);
        
        fs.writeFile(newPath, rawData, function (err) {
            if (err) {
                console.log(err);
                res.send({
                    "code": 400,
                    "message": "Failed to upload file",
                });
            } else {
                res.send({
                    "code": 200,
                    "message": "File uploaded successfully",
                });
            }
        });
    });
}