import { useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../context/userContext";

export const useUserAuth = () => {
  const { user, loading } = useContext(UserContext);
  const navigate = useNavigate();
  const hasRedirected = useRef(false); // ✅ Prevent multiple redirections

  useEffect(() => {
    // ✅ Wait for loading to complete
    if (loading) return;
    
    // ✅ If user exists, reset redirect flag and return
    if (user) {
      hasRedirected.current = false;
      return;
    }

    // ✅ Only redirect once when no user and not loading
    if (!user && !hasRedirected.current) {
      hasRedirected.current = true;
      console.log("No user found - redirecting to login");
      navigate("/login");
      // ✅ DON'T call clearUser() here - it's redundant and causes issues
    }
  }, [user, loading, navigate]); // ✅ Removed clearUser from dependencies
};