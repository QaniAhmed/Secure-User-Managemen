import express from "express";
import bodyParser from "body-parser";
import db from "./config/db.js";
const app = express();
// app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.get("/", (req, res) => {
  res.send("welcome");
});

app.post("/SignUP", async (req, res) => {
  //   console.log(req.body);
  const email = req.body.email;
  const name = req.body.name;
  const password = req.body.password;
  console.log(email + " " + password);
  try {
    const result = await db.query(
      "insert into users(name,email,password) values($1,$2,$3) ",
      [name, email, password]
    );
    console.log("inserting process done successfully ");
    res.status(201).send("User created successfully");
  } catch (err) {
    console.log("error in inserting process: ", err);
    if (err.code == 23505) {
      // This is a conflict (email already exists)
      //secure msg not clear to attackers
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
