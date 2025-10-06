import { API_PATHS } from "./apiPaths";
import axiosInstance from "./axiosInstance";

const uploadAvatar = async (file) => {
  const formData = new FormData();
  formData.append("avatar", file); // 👈 must match backend field name

  try {
    const response = await axiosInstance.post(
      API_PATHS.UPLOAD_IMAGE, // e.g. /api/users/avatar
      formData
    );
    return response.data; // backend should return Cloudinary URL
  } catch (error) {
    console.error("Error while uploading avatar:", error);
    throw error;
  }
};

export default uploadAvatar;
