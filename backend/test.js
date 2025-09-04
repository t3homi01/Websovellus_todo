import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db.js";
import { hash } from "bcrypt";
import jwt from "jsonwebtoken";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initializeTestDb = () => {
  const sql = fs.readFileSync(path.resolve(__dirname, "../db.sql"), "utf8");
  pool.query(sql, (err) => {
    if (err) {
      console.error("Error initializing test database:", err);
    }
  });
};

const insertTestUser = (email, password) => {
  hash(password, 10, (err, hashedPassword) => {
    if (err) return;
    pool.query("INSERT INTO users (email, password) VALUES ($1, $2)", [
      email,
      hashedPassword,
    ]);
  });
};

const getToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET);
};

export { initializeTestDb, insertTestUser, getToken };
