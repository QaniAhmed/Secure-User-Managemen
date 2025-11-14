import express from "express";
import bodyParser from "body-parser";
import db from "./config/db.js";
import crypto from "crypto";
import { sendVerificationEmail } from "./utils/mailer.js";

const app = express();
app.use(bodyParser.json());

app.get("/", (req, res) => {
  res.send("welcome");
});

app.post("/register", async (req, res, next) => {
  const email = req.body.email;
  const name = req.body.name;
  const password = req.body.password;
  const ver_token = crypto.randomBytes(32).toString("hex");
  const token_exp = new Date(Date.now() + 1000 * 60); //24 hour

  try {
    await db.query(
      "INSERT INTO users(name,email,password,verification_token,token_expiry) VALUES($1,$2,$3,$4,$5)",
      [name, email, password, ver_token, token_exp]
    );

    // Send verification email
    await sendVerificationEmail(email, ver_token);

    console.log("inserting process done successfully ");
    //create token and and send the email verfication link

    res.status(201).send("User created successfully");
  } catch (err) {
    console.log("error in inserting process: ", err);
    if (err.code == 23505) {
      // This is a conflict (email already exists) //secure msg not clear to attackers
      res.status(409).json({ message: "Unable to process the request" });
    }
    //global error handling
    next(err);
  }
});

app.use("/verify-email", async (req, res, next) => {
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
app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ message: "Invalid request" });
});

app.listen(3000, "localhost", () => {
  console.log("lestening . . .");
});
