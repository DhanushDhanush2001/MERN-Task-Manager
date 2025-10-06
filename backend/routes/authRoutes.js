const express = require("express");
const { registerUser,loginUser,getUserProfile,updateUserProfile,forgotPassword,verifyForgotPassword,resetPassword,
changePassword,} = require("../controllers/authController");
const { auth } = require("../middlewares/authmiddleware");
const upload = require("../config/multer");
const {fieldsValidation} = require('../middlewares/fieldsValidation');


const router = express.Router();

router.route("/register").post(upload.single("avatar"),fieldsValidation(["name", "email", "password"]),registerUser);
router.route("/login").post(fieldsValidation(["email", "password"]),loginUser);
router.route("/user-details").get(auth,getUserProfile);
router.route("/update-user/:id").put(auth, upload.single("avatar"), updateUserProfile);
router.route("/forgot-password").post(forgotPassword);
router.route("/verify-otp").post(verifyForgotPassword);
router.route("/reset-password").post(resetPassword);
router.route("/change-password").put(auth,changePassword);

module.exports = router;
