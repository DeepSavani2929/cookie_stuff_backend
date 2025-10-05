require("dotenv").config();
require("./config/dbConnect.js");
const express = require("express");
const ngrok = require("ngrok");
const app = express();
const cors = require("cors");
const port = process.env.PORT;
const router = require("./routes/index.js");
const cookieParser = require("cookie-parser");
const stripeWebhook = require("./routes/stripeWebhook.js");

app.use("/stripe", stripeWebhook);
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONT_URL,
    credentials: true,
  })
);

app.use("/images", express.static("public/images"));

app.use("/api", router);
app.listen(port, async () => {
  console.log(`Server started at ${port}`);
});
