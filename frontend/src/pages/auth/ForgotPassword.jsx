import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/layouts/AuthLayout";
import { UserContext } from "../../context/userContext";
import { API_PATHS } from "../../utils/apiPaths";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";

const ForgotPassword = () => {
  const { updateUser } = useContext(UserContext);
  const [data, setData] = useState({ email: "" });
  const [isLoading, setIsLoading] = useState(false); // ✅ Add loading state
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ Enable button only when email is valid and not loading
  const validValue = data.email.trim() !== "" && data.email.includes("@");

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validValue) return; // ✅ Extra validation
    
    setIsLoading(true); // ✅ Set loading state
    
    try {
      // ✅ Use proper axios call structure
      const response = await axiosInstance.post(API_PATHS.AUTH.FORGOT_PASSWORD, {
        email: data.email,
      });

      // ✅ Check response structure properly
      if (response.data?.error) {
        toast.error(response.data.message || "Something went wrong");
        return;
      }

      if (response.data?.success) {
        toast.success(response.data.message || "Reset email sent successfully!");

        // ✅ Store reset email in context for OTP verification
        updateUser({ resetEmail: data.email });

        // ✅ Navigate to OTP verification with email data
        navigate("/verify-otp", { 
          state: { 
            email: data.email,
            type: "forgot-password" // ✅ Specify the type for OTP component
          } 
        });
        
        setData({ email: "" }); // ✅ Clear form
      } else {
        // ✅ Handle unexpected response structure
        toast.error("Unexpected response format");
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      
      // ✅ Better error handling
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.status === 400) {
        toast.error("Email not found. Please check your email address.");
      } else if (error.response?.status >= 500) {
        toast.error("Server error. Please try again later.");
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        toast.error("Network error. Please check your connection.");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false); // ✅ Reset loading state
    }
  };

  return (
    <AuthLayout>
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white text-gray-500 max-w-md w-full mx-4 md:p-6 p-4 rounded-2xl shadow-[0px_0px_10px_0px] shadow-black/10">
          <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
            Forgot Password?
          </h2>
          
          <p className="text-sm text-gray-600 text-center mb-6">
            Enter your email address and we'll send you a link to reset your password.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="flex flex-col">
              <label
                htmlFor="email"
                className="mb-1 text-sm font-medium text-gray-700"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={data.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                disabled={isLoading} // ✅ Disable during loading
                required
                className="w-full border border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none rounded py-2.5 px-4 disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={!validValue || isLoading} // ✅ Disable when invalid or loading
              className={`w-full mt-6 py-2.5 rounded  text-white font-medium transition-all duration-200 active:scale-95 
                ${
                  validValue && !isLoading
                    ? "bg-blue-500 hover:bg-blue-500 shadow-md hover:shadow-lg"
                    : "bg-blue-500 cursor-not-allowed"
                }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </div>
              ) : (
                "Send Reset Email"
              )}
            </button>
          </form>

          <div className="flex items-center justify-center mt-6">
            <div className="text-center text-sm text-gray-600">
              Remember your password?{" "}
              <Link
                className="font-medium text-indigo-600 hover:text-indigo-500 underline transition-colors"
                to="/login"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;