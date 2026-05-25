import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// ============================================
// MYSQL CONNECTION POOL
// ============================================

const db = mysql.createPool({

  host: process.env.DB_HOST,

  user: process.env.DB_USER,

  password: process.env.DB_PASSWORD,

  database: process.env.DB_NAME,

  waitForConnections: true,

  connectionLimit: 10,

  queueLimit: 0

});


// ============================================
// TEST DATABASE CONNECTION
// ============================================

try {

  const connection = await db.getConnection();

  console.log("✅ MySQL Connected Successfully!");

  connection.release();

} catch (error) {

  console.error(
    "❌ MySQL Connection Failed:",
    error.message
  );
}


// ============================================
// EXPORT
// ============================================

export default db;