import React, { useState, useRef, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../../components/layouts/AuthLayout";
import { UserContext } from "../../context/userContext";
import { API_PATHS } from "../../utils/apiPaths";
import axiosInstance from "../../utils/axiosInstance";
import toast from "react-hot-toast";

const VerifyOtp = () => {
  const { user, updateUser } = useContext(UserContext); // Get email from context
  const navigate = useNavigate();

  const email = user?.resetEmail; // Email stored in UserContext
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef([]);

  // Redirect if email not in context
  useEffect(() => {
    if (!email) {
      toast.error("No email found. Please start the process again.");
      navigate("/forgot-password");
    }
  }, [email, navigate]);

  // OTP countdown timer
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(prev => prev - 1), 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      if (otp[index]) {
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    }
    if (e.key === "ArrowLeft" && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    const newOtp = new Array(6).fill("");
    for (let i = 0; i < pastedData.length; i++) newOtp[i] = pastedData[i];
    setOtp(newOtp);
    inputRefs.current[Math.min(pastedData.length, 5)]?.focus();
  };

  const isValidOtp = otp.every(d => d !== "") && otp.join("").length === 6;

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!isValidOtp) {
    toast.error("Please enter complete 6-digit OTP");
    return;
  }

  setIsLoading(true);
  try {
    const otpString = otp.join("");
    const response = await axiosInstance.post(API_PATHS.AUTH.VERIFY_OTP, { email, otp: otpString });

    if (response.data?.success) {
      toast.success(response.data.message || "OTP verified successfully!");
      setOtp(new Array(6).fill(""));

      // Navigate to ResetPassword with email and resetToken (OTP or backend-provided token)
      navigate("/reset-password", {
        state: { email, resetToken: response.data.resetToken || otpString } 
      });

    } else {
      toast.error(response.data?.message || "Invalid OTP");
    }
  } catch (error) {
    console.error("OTP verification error:", error);
    toast.error(error.response?.data?.message || "Verification failed. Please try again.");
  } finally {
    setIsLoading(false);
  }
};


  const handleResend = async () => {
    if (!canResend) return;
    setIsLoading(true);
    try {
      const response = await axiosInstance.post(API_PATHS.AUTH.FORGOT_PASSWORD, { email });
      if (response.data?.success) {
        toast.success("OTP sent successfully!");
        setTimer(60);
        setCanResend(false);
        setOtp(new Array(6).fill(""));
      } else {
        toast.error(response.data?.message || "Failed to resend OTP");
      }
    } catch (error) {
      console.error("Resend OTP error:", error);
      toast.error(error.response?.data?.message || "Failed to resend OTP");
    } finally {
      setIsLoading(false);
    }
  };

  if (!email) return null;

  return (
    <AuthLayout>
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white max-w-md w-full p-6 rounded-2xl shadow-md flex flex-col items-center">
          <p className="text-2xl font-semibold text-gray-900 text-center">Reset Password OTP</p>
          <p className="mt-2 text-sm text-gray-600 text-center">Enter the 6-digit code sent to your email</p>
          <p className="text-sm font-medium text-gray-900 text-center">{email}</p>

          <form onSubmit={handleSubmit} className="w-full mt-6">
            <div className="grid grid-cols-6 gap-2 sm:gap-3 w-full">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={el => inputRefs.current[idx] = el}
                  type="text"
                  inputMode="numeric"
                  maxLength="1"
                  value={digit}
                  onChange={e => handleChange(e, idx)}
                  onKeyDown={e => handleKeyDown(e, idx)}
                  onPaste={handlePaste}
                  disabled={isLoading}
                  className="w-full h-12 sm:h-14 bg-indigo-50 text-gray-900 text-xl sm:text-2xl rounded-md outline-none text-center focus:ring-2 focus:ring-indigo-400 focus:bg-white"
                  autoComplete="off"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={!isValidOtp || isLoading}
              className={`mt-8 w-full h-12 rounded-full text-white font-medium transition-colors ${
                isValidOtp && !isLoading ? "bg-indigo-500 hover:bg-indigo-600" : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              {isLoading ? "Verifying..." : "Verify & Continue"}
            </button>
          </form>

          <div className="flex flex-col items-center mt-6 space-y-2">
            <p className="text-sm text-gray-600">Didn't receive the code?</p>
            {canResend ? (
              <button
                onClick={handleResend}
                disabled={isLoading}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500 underline disabled:opacity-50"
              >
                Resend OTP
              </button>
            ) : (
              <p className="text-sm text-gray-500">Resend in {timer}s</p>
            )}
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};

export default VerifyOtp;
