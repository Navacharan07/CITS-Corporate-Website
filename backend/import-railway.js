
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

async function importDatabase() {
    let connection;

    try {
        console.log("Connecting to Railway MySQL...");

        connection = await mysql.createConnection({
            host: "reseau.proxy.rlwy.net",
            port: 25598,
            user: "root",
            password: process.env.RAILWAY_DB_PASSWORD,
            database: "railway",
            multipleStatements: true,
ssl: {rejectUnauthorized: false},
connectTimeout: 20000
        });

        console.log("Railway MySQL Connected!");

        const sqlPath = path.join(__dirname, "..", "cits_corporate.sql");
        const sql = fs.readFileSync(sqlPath, "utf8");

        await connection.query(sql);

        console.log("SUCCESS: SQL imported into Railway!");
        
        const [tables] = await connection.query("SHOW TABLES");
        console.log("Tables imported:", tables.length);
        console.log(tables.map(row => Object.values(row)[0]));

    } catch (error) {
        console.error("Import failed:", error.message);
    } finally {
        if (connection) await connection.end();
    }
}

importDatabase();
