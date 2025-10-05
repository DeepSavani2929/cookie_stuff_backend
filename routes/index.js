const router = require("express").Router();
const courseRoute = require("./courseRoute.js");
const cartRoute = require("./cartRoute.js");
const authRoute = require("./authRoute.js");
const buyCourses = require("./buyCourses.js");

router.use("/auth", authRoute);
router.use("/allCourses", courseRoute);
router.use("/allCartCourses", cartRoute);
router.use("/buyAllCartCourses", buyCourses);

module.exports = router;
