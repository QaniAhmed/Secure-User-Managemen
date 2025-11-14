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

app.post("/SignUP", async (req, res) => {
  const email = req.body.email;
  const name = req.body.name;
  const password = req.body.password;
  const ver_token = crypto.randomBytes(32).toString("hex");
  const token_exp = new Date(Date.now() + 1000 * 60 * 60 * 24); //24 hour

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
app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ message: "Invalid request" });
});

app.listen(3000, "localhost", () => {
  console.log("lestening . . .");
});
