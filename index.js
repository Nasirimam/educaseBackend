const express = require("express");
const { connection } = require("./db");
const cors = require("cors");
const school = require("./routes/school.route");
const schoolRouter = require("./routes/school.route");

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("Welcome");
});

app.use("/", schoolRouter);

const PORT = process.env.PORT || 4500;

app.listen(PORT, async () => {
  try {
    await connection; // make sure DB connection is awaited
    console.log("✅ Connected To DB");
  } catch (error) {
    console.log("❌ Error While Connecting to DB");
    console.log(error);
  }
  console.log(`🚀 Server Is Running On Port ${PORT}`);
});
