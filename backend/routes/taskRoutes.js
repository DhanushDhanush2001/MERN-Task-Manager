const express = require("express");
const {getTasks,getDashboardData,getUserDashboardData,getTaskById,createTask,updateTask,
deleteTask,updateTaskStatus,updateTaskChecklist,} = require("../controllers/taskController");
const { auth,adminOnly } = require("../middlewares/authmiddleware");


const router = express.Router();

router.route("/dashboard-data").get(auth,getDashboardData);
router.route("/user-dashboard-data").get(auth,getUserDashboardData);
router.route("/get-tasks").get(auth,getTasks);
router.route("/get-tasks/:id").get(auth, getTaskById);
router.route("/create-task").post(auth,adminOnly,createTask);
router.route("/update-task/:id").put(auth,updateTask);
router.route("/delete-task/:id").delete(auth,deleteTask);
router.route("/updatetask-status/:id").put(auth,updateTaskStatus);
router.route("/updatetask-todo/:id").put(auth,updateTaskChecklist);

module.exports = router;