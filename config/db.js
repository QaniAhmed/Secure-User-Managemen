import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const db = new pg.Client({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});
db.connect()
  .then(() => {
    console.log("DB connection: work");
  })
  .catch((err) => {
    console.log("Error in DB connection", err);
  });

export default db;
