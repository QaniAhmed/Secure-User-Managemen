import express from "express";
import bodyParser from "body-parser";
import db from "./config/db.js";
import verify_email from "./routers/verify-email.js";
import register from "./routers/register.js";
import login from "./routers/login.js";

const app = express();
app.use(bodyParser.json());
app.get("/", (req, res) => {
  res.send("welcome");
});
app.use("/register", register);
app.use("/verify-email", verify_email);
app.use("/login", login);

//global error middle-ware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ message: "Invalid request" });
});

app.listen(3000, "localhost", () => {
  console.log("lestening . . .");
});
