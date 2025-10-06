const express = require("express");
const {getUser,getUserById,deleteUser} = require("../controllers/userController");
const { auth, adminOnly } = require("../middlewares/authmiddleware");



const router = express.Router();

router.route("/getall-users").get(auth,adminOnly,getUser);
router.route("/getuser/:id").get(auth,adminOnly,getUserById);
router.route("/delete-user/:id").delete(auth,adminOnly,deleteUser);


module.exports = router;