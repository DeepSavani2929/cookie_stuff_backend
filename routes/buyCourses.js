const router = require("express").Router();

const buyCourses = require("../controllers/buyCoursesController");
const authorization = require("../middleware/authorization");

router.post("/createCheckoutSession", authorization, buyCourses);

module.exports = router;
