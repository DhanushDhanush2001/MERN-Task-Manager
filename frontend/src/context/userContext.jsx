import React, { createContext, useState, useEffect, useRef } from "react";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);        // ✅ error state
  const [isUpdated, setIsUpdated] = useState(false); // ✅ track password update
  const isInitialized = useRef(false);

  const getUserFromStorage = () => {
    try {
      const storedUser = sessionStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    const checkAuthentication = async () => {
      let currentUser = null;

      try {
        const cachedUser = getUserFromStorage();
        if (cachedUser) {
          setUser(cachedUser);
          currentUser = cachedUser;
        }

        const response = await axiosInstance.get(API_PATHS.AUTH.GET_PROFILE, {
          withCredentials: true,
        });

        if (response.data && (response.data.id || response.data._id || response.data.email)) {
          setUser(response.data);
          currentUser = response.data;
          sessionStorage.setItem('user', JSON.stringify(response.data));
        } else if (response.status === 200) {
          sessionStorage.removeItem('user');
          setUser(null);
          currentUser = null;
        }
      } catch (error) {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          sessionStorage.removeItem('user');
          setUser(null);
        } else if (!currentUser) {
          const fallbackUser = getUserFromStorage();
          if (fallbackUser) setUser(fallbackUser);
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  const updateUser = (userData) => {
    setUser(userData);
    if (userData) {
      sessionStorage.setItem('user', JSON.stringify(userData));
    } else {
      sessionStorage.removeItem('user');
    }
    setLoading(false);
  };

  const clearUser = () => {
    setUser(null);
    sessionStorage.removeItem('user');
    setLoading(false);
  };

  const login = (userData) => {
    setUser(userData);
    sessionStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      await axiosInstance.post(API_PATHS.AUTH.LOGOUT, {}, { withCredentials: true });
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      sessionStorage.removeItem('user');
      setUser(null);
    }
  };

  // ✅ New: updatePassword function
  const updatePassword = async ({ oldPassword, newPassword }) => {
    try {
      setError(null);
      setIsUpdated(false);

      const response = await axiosInstance.put(
        API_PATHS.AUTH.UPDATE_PASSWORD,
        { oldPassword, newPassword },
        { withCredentials: true }
      );

      if (response.data.success) {
        setIsUpdated(true);
      } else {
        setError(response.data.message || "Failed to update password");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  // Reset password via OTP
const resetPassword = async ({ email, resetToken, newPassword }) => {
  try {
    setError(null);
    setIsUpdated(false);

    const response = await axiosInstance.put(
      API_PATHS.AUTH.RESET_PASSWORD, // backend endpoint for reset
      { email, resetToken, newPassword }
    );

    if (response.data.success) {
      setIsUpdated(true);
      toast.success("Password reset successfully!");
    } else {
      setError(response.data.message || "Failed to reset password");
    }
  } catch (err) {
    setError(err.response?.data?.message || "Something went wrong");
  }
};

  const clearError = () => setError(null);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        updateUser,
        clearUser,
        login,
        logout,
        updatePassword,
        resetPassword, // ✅ added here
        error,          // ✅ added
        clearError,     // ✅ added
        isUpdated,      // ✅ added
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
