// for database connection
const mysql = require('mysql2/promise');
require('dotenv').config();

const database = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

// Test the database connection
(async() => {
    try{
        // Get a connection from the pool
        const connection = await database.getConnection(); // Test connection
        console.log('Database connected successfully.'); // If successful
        connection.release(); // Release the connection back to the pool
    } catch(err) { 
        console.log('Database connection failed:', err.message);
    }
})();

// Export the database connection pool
module.exports = database;