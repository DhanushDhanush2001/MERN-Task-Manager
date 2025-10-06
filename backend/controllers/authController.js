const User = require("../models/User");
const { sendEmail } = require("../config/sendEmail");
const { generatedOtp } = require("../utils/generatedOtp");
const { forgotPasswordTemplate } = require("../utils/forgotPasswordTemplate");
const bcrypt = require("bcryptjs");
const { uploadImageClodinary } = require("../utils/uploadImageClodinary");
const { generatedAccessToken } = require("../utils/generatedAccessToken");

// ---------------- LOGIN ---------------- //
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ msg: "Provide email and password" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid email" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ msg: "Password does not match" });

    // ✅ CORRECTED VERSION
    const token = generatedAccessToken(user._id, res);

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImageUrl: user.profileImageUrl,
      token: token, // ✅ Use the actual token variable, not the function
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Login failed!", err: err.message });
  }
};

// ---------------- REGISTER ---------------- //
const registerUser = async (req, res) => {
  try {
    const { name, email, password} = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ msg: "Provide all required fields" });

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "User already exists!" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let profileImageUrl = null;
    if (req.file) {
      const uploadedImage = await uploadImageClodinary(req.file.buffer);
      profileImageUrl = uploadedImage.secure_url;
    }

    

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      profileImageUrl,
    });

    const token = generatedAccessToken(newUser._id);

    res.status(200).json({ msg: "User Created Successfully!",token, data: newUser });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Cannot Register", err: err.message });
  }
};

// ---------------- GET USER PROFILE ---------------- //
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error", err: err.message });
  }
};

// ---------------- UPDATE USER PROFILE ---------------- //
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }

    if (req.file) {
      const uploadedImage = await uploadImageClodinary(req.file.buffer);
      user.profileImageUrl = uploadedImage.secure_url;
    }

    const updatedUser = await user.save();

    const token = generatedAccessToken(updatedUser._id, res);

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      profileImageUrl: updatedUser.profileImageUrl,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error", err: err.message });
  }
};

// ---------------- FORGOT PASSWORD ---------------- //
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Email not found" });

    const otp = generatedOtp();
    const expireTime = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await User.findByIdAndUpdate(user._id, {
      forgot_password_otp: otp,
      forgot_password_expiry: expireTime,
    });

    await sendEmail({
      sendTo: email,
      subject: "Forgot password",
      html: forgotPasswordTemplate({ name: user.name, otp }),
    });

    res.json({ message: "Check your email for OTP", success: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message, success: false });
  }
};

// ---------------- VERIFY FORGOT PASSWORD OTP ---------------- //
const verifyForgotPassword = async (req, res) => {
  try {
    const { otp, email } = req.body; // Include email if needed

    if (!otp)
      return res.status(400).json({ message: "Provide an OTP" });

    // Fetch the user based on email
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email" });

    if (!user.forgot_password_otp || user.forgot_password_expiry < Date.now())
      return res.status(400).json({ message: "OTP expired" });

    if (otp !== user.forgot_password_otp)
      return res.status(400).json({ message: "Invalid OTP" });

    await User.findByIdAndUpdate(user._id, {
      forgot_password_otp: null,
      forgot_password_expiry: null,
    });

    res.json({ message: "OTP verified successfully", success: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message, success: false });
  }
};


// ---------------- RESET PASSWORD ---------------- //
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;
    if (!email || !newPassword || !confirmPassword)
      return res.status(400).json({ message: "Provide all fields" });
    if (newPassword !== confirmPassword)
      return res.status(400).json({ message: "Passwords do not match" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: "Password updated successfully", success: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message, success: false });
  }
};

// ---------------- CHANGE PASSWORD ---------------- //
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword)
      return res.status(400).json({ message: "Provide all fields" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Old password is incorrect" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: "Password changed successfully", success: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message, success: false });
  }
};

module.exports = {
  loginUser,
  registerUser,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  verifyForgotPassword,
  resetPassword,
  changePassword,
};
