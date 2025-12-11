// AppContextProvider.jsx
import { useState, useEffect, useCallback } from "react";
import { AppContext } from "./AppContext";
import { toast } from "react-toastify";
import axios from "axios";

// ✅ Enable cookies for cross-origin requests
axios.defaults.withCredentials = true;

const AppContextProvider = ({ children }) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userData, setUserData] = useState(null);

    const getUserData = useCallback(async () => {
        try {
            const { data } = await axios.get(`${backendUrl}/api/auth/data`);
            if (data.success) {
                setUserData(data.userData);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
            toast.error(error.response?.data?.message || "Failed to fetch user data");
        }
    }, [backendUrl]);

   const getAuthState = useCallback(async () => {
  try {
    const { data } = await axios.get(`${backendUrl}/api/auth/is-authenticated`);
    if (data.success) {
      setIsLoggedIn(true);
      getUserData();
    } else {
      setIsLoggedIn(false);
    }
  } catch (error) {
    if (error.response?.status === 401) {
      // User not logged in (silent fail)
      setIsLoggedIn(false);
    } else {
      console.error("Auth check failed:", error);
    }
  }
}, [backendUrl, getUserData]);
useEffect(() => {
  getAuthState();
}, [getAuthState]); // 🔥 add getAuthState as dependency


    return (
        <AppContext.Provider
            value={{
                backendUrl,
                isLoggedIn,
                setIsLoggedIn,
                userData,
                setUserData,
                getUserData
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export default AppContextProvider;
