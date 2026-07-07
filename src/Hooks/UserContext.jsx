import { createContext, useState, useEffect, useCallback } from "react";
import axios from "../config/api/axios";
import { setAccessToken, clearAuth } from "../config/api/token";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("userDetails");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [paper, setPaper] = useState("");
  const [paperList, setPaperList] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("userDetails", JSON.stringify(user));
    } else {
      localStorage.removeItem("userDetails");
    }
  }, [user]);

  // Store the authenticated user + access token after login.
  // Role is lower-cased so UI checks (e.g. role === "hod") are consistent.
  const login = useCallback(({ accessToken, user: u }) => {
    if (accessToken) setAccessToken(accessToken);
    const normalized = { ...u, role: (u.role || "").toLowerCase() };
    setUser(normalized);
    return normalized;
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post("/auth/logout");
    } catch (_) {
      /* ignore network errors on logout */
    }
    clearAuth();
    setUser(null);
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        login,
        logout,
        paper,
        setPaper,
        paperList,
        setPaperList,
        notes,
        setNotes,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;
