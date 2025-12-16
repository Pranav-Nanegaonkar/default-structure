const mysql = require('mysql');
var applicationkey = process.env.APPLICATION_KEY

var config = {
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    timezone: 'IST',
    multipleStatements: true,
    charset: 'UTF8MB4_GENERAL_CI',
    timeout: 20000,
    port: process.env.MYSQL_PORT
}

exports.executeQuery = (query, supportKey, callback) => {
    var connection = mysql.createConnection(config);
    try {
        connection.connect();
        console.log(query);
        connection.query(query, callback);
    } catch (error) {
        console.log("Exception In: " + query + " Error: ", error);
    } finally {
        connection.end();
    }
}

exports.executeQueryData = (query, data, supportKey, callback) => {
    var connection = mysql.createConnection(config);
    try {
        connection.connect();
        console.log(query, data);
        connection.query(query, data, callback);
    } catch (error) {
        console.log("Exception In: " + query + " Error: ", error);
        connection.end();
    } finally {
        connection.end();
    }
}

exports.openConnection = () => {
    try {
        const con = mysql.createConnection(config);
        con.connect();
        con.beginTransaction(function (err) {
            if (err) {
                throw err;
            }
        });
        return con;
    } catch (error) {
        console.error(error);
    }
}

exports.executeDML = (query, data, supportKey, connection, callback) => {
    try {
        console.log(query, data);
        connection.query(query, data, callback);
    } catch (error) {
        console.log("Exception In: " + query + " Error: ", error);
        callback(error);
    }
}

exports.rollbackConnection = (connection) => {
    try {
        connection.rollback(function () {
            connection.end();
        });
    } catch (error) {
        console.error(error);
    }
}

exports.commitConnection = (connection) => {
    try {
        connection.commit(function () {
            connection.end();
        });
    } catch (error) {
        console.error(error);
    }
}

exports.getSystemDate = function () {
    let date_ob = new Date();
    let day = ("0" + date_ob.getDate()).slice(-2);
    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);
    let year = date_ob.getFullYear();
    let hours = ("0" + date_ob.getHours()).slice(-2);
    let minutes = ("0" + date_ob.getMinutes()).slice(-2);
    let seconds = ("0" + date_ob.getSeconds()).slice(-2);
    
    date_cur = year + "-" + month + "-" + day + " " + hours + ":" + minutes + ":" + seconds;
    return date_cur;
}

exports.getCurentDate = function () {
    var today = new Date();
    var date_ob = new Date(today);
    date_ob.setDate(today.getDate());
    let day = ("0" + date_ob.getDate()).slice(-2);
    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);
    let year = date_ob.getFullYear();
    date_cur = year + "-" + month + "-" + day;
    return date_cur;
}

exports.getNextDate = function () {
    var today = new Date();
    var date_ob = new Date(today);
    date_ob.setDate(today.getDate() + 1);
    let day = ("0" + date_ob.getDate()).slice(-2);
    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);
    let year = date_ob.getFullYear();
    date_cur = year + "-" + month + "-" + day;
    return date_cur;
}