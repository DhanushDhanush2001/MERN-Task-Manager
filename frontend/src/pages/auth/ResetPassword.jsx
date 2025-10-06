import React, { useState, useContext, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/layouts/AuthLayout";
import Input from "../../components/Inputs/Input";
import { UserContext } from "../../context/userContext";
import { API_PATHS } from "../../utils/apiPaths";
import axiosInstance from "../../utils/axiosInstance";
import toast from "react-hot-toast";

const ResetPassword = () => {
  const { user, updateUser } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();

  const stateData = location.state || {};
  const email = stateData?.email || user?.resetEmail || user?.email;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!email) {
      toast.error("Please complete the forgot password process first.");
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  const isValidPassword = (password) => password.length >= 8;
  const isValidForm = () =>
    newPassword === confirmPassword && isValidPassword(newPassword);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!isValidForm()) {
      toast.error("Passwords must match and be at least 8 characters long");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axiosInstance.post(API_PATHS.AUTH.RESET_PASSWORD, {
        email,
        newPassword,
        confirmPassword, // match backend
      });

      if (response.data?.success) {
        toast.success(response.data.message || "Password reset successfully!");
        updateUser({ resetEmail: null });
        navigate("/login", { replace: true });
      } else {
        toast.error(response.data?.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Reset password error:", error);
      toast.error(
        error.response?.data?.message || "Failed to reset password"
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!email) return null;

  return (
    <AuthLayout>
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white max-w-md w-full p-6 rounded-2xl shadow-md">
          <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
            Reset Password
          </h2>

          <form onSubmit={handleResetPassword}>
            {/* New Password */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">New Password</label>
              <div className="relative">
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  disabled={isLoading}
                  required
                  className="w-full border border-gray-300 rounded py-2.5 px-4 pr-10 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-gray-100"
                />
                {/* <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? "Hide" : "Show"}
                </button> */}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Password must be at least 8 characters long
              </p>
            </div>

            {/* Confirm Password */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">Confirm Password</label>
              <div className="relative">
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  disabled={isLoading}
                  required
                  className="w-full border border-gray-300 rounded py-2.5 px-4 pr-10 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-gray-100"
                />
                {/* <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button> */}
              </div>
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-xs text-red-500 mt-1">
                  Passwords do not match
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={!isValidForm() || isLoading}
              className={`w-full py-2.5 rounded text-white font-medium ${
                isValidForm() && !isLoading
                  ? "bg-indigo-600 hover:bg-indigo-700"
                  : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
