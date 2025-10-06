export const BASE_URL = "http://localhost:8000";

//utils/apiPath.js
export const API_PATHS={
    AUTH:{
        REGISTER: "/api/auth/register", //Register a new user (admin or member)
        LOGIN: "/api/auth/login", //Authenticate user and return JWT token
        GET_PROFILE: "/api/auth/user-details", //Get logged in user details
        FORGOT_PASSWORD: "/api/auth/forgot-password",
        VERIFY_OTP: "/api/auth/verify-otp",
        RESET_PASSWORD: "/api/auth/reset-password",
        UPDATE_PASSWORD: "/api/auth/change-password",
    },
     USERS: {
    GET_ALL_USERS: "/api/user/getall-users", //get all users admin only
    GET_USER_BY_ID: (userId) => `/api/user/getuser/${userId}`, // get user by id
    CREATE_USER: "/api/user/register", //create a new user admin only
    UPDATE_USER: (userId) => `/api/user/update-user/${userId}`, //update user details
    DELETE_USER: (userId) => `/api/user/delete-user/${userId}`, //delete user
  },
  TASKS: {
    GET_DASHBOARD_DATA: "/api/task/dashboard-data",
    GET_USER_DASHBOARD_DATA: "/api/task/user-dashboard-data", 
    GET_ALL_TASKS: "/api/task/get-tasks",
    GET_TASK_BY_ID: (taskId) => `/api/task/get-tasks/${taskId}`,
    CREATE_TASK: "/api/task/create-task",
    UPDATE_TASK: (taskId) => `/api/task/update-task/${taskId}`,
    DELETE_TASK: (taskId) => `/api/task/delete-task/${taskId}`,

    UPDATE_TASK_STATUS: (taskId) => `/api/task/updatetask-status/${taskId}`, ///update task status
    UPDATE_TODO_CHECKLIST: (taskId) => `/api/task/updatetask-todo/${taskId}`, // update task checkList
  },
  REPORTS: {
    EXPORT_TASKS: "/api/report/export-tasks", //download all task as an excel file
    EXPORT_USERS: "/api/report/export-users", //download user-task report
  },
  IMAGE: {
    UPLOAD_IMAGE: "/api/auth/register",
  },
};
