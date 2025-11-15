import express from "express";
const verify_email = express.Router();
import db from "../config/db.js";
// import bodyParser from "body-parser";
// verify_email.use(bodyParser.json());

verify_email.get("/", async (req, res, next) => {
  const user_token = req.query.token;
  console.log(user_token);
  try {
    //check in DB
    const result = await db.query(
      "select id,verified,verification_token,token_expiry from users where verification_token=$1 ",
      [user_token]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }
    const user = result.rows[0];
    console.log("new Date()" + new Date());
    console.log("user.token_exp" + user.token_exp);
    if (new Date() > user.token_exp) {
      return res.status(400).json({ message: "Token has expired" });
    }
    await db.query(
      "UPDATE users SET verified=$1, verification_token=$2, token_expiry=$3 WHERE id=$4",
      [true, null, null, user.id]
    );
    res.status(200).json({ message: "Email verified successfully!" });
  } catch (err) {
    next(err);
  }
});

export default verify_email;
