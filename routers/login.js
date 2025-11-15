import { Router } from "express";
import db from "../config/db.js";
import bcrypt from "bcrypt";
const login = Router();

login.post("/", async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  //find email
  try {
    const result = await db.query(
      "select email,password from users where email= $1",
      [email]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    } else {
      const db_pass = result.rows[0].password;
      //compare
      if (await bcrypt.compare(password, db_pass)) {
        return res.status(200).json({ message: "ok" });
      } else {
        return res.status(401).json({ message: "Invalid email or password" });
      }
    }
  } catch (err) {
    console.log("error in login process ", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});
export default login;
