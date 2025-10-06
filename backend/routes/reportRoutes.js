const express = require("express");
const {exportTasksReport,exportUsersReport} = require("../controllers/reportController");
const { auth, adminOnly } = require("../middlewares/authmiddleware");



const router = express.Router();

router.route("/export-tasks").get(auth,adminOnly,exportTasksReport);
router.route("/export-users").get(auth,adminOnly,exportUsersReport);



module.exports = router;