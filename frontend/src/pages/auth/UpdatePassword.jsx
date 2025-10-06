import React, { useState, useEffect, useContext } from "react";
import { UserContext } from "../../context/userContext"; // ✅ using useContext
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { toast } from "react-toastify";
import Input from "../../components/Inputs/Input";

const UpdatePassword = () => {
  const { updatePassword, error, clearError, isUpdated } = useContext(UserContext);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = {
      oldPassword,
      newPassword,
    };
    await updatePassword(formData); // 🔥 call context action
  };

  useEffect(() => {
  if (isUpdated) {
    toast.success("Password Updated Successfully", { position: "bottom-center" });
    setOldPassword("");
    setNewPassword("");
  }

  if (error) {
    toast.error(error, { position: "bottom-center" });
    clearError();
  }
}, [isUpdated, error, clearError]);

  return (
    <DashboardLayout activeMenu="Change Password">
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Update Password
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Old Password */}
          <div>
            <label
              htmlFor="oldPassword"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Old Password
            </label>
            <Input
              id="oldPassword"
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter old password"
              required
            />
          </div>

          {/* New Password */}
          <div>
            <label
              htmlFor="newPassword"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              New Password
            </label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter new password"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full btn-primary hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition active:scale-95"
          >
            Update Password
          </button>
        </form>
      </div>
    </div>
    </DashboardLayout>
  );
};

export default UpdatePassword;
