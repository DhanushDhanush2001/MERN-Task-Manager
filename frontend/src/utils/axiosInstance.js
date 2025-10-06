import axios from "axios";
import { BASE_URL } from "./apiPaths";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  withCredentials: true, // Cookies will always be sent
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Optional: attach token from localStorage if exists
    const accessToken = localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;

      if (status === 401) {
        // Session expired or invalid credentials
        console.warn("Unauthorized access - session may have expired");
        // Do not forcibly clear localStorage; let UserProvider handle state
      }

      if (status === 500) {
        console.error("Server Error. Please try again later");
      }
    } else if (error.code === "ECONNABORTED") {
      console.error("Request Timeout. Please try again later");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
