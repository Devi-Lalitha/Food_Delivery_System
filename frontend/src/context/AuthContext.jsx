"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import {
  fetchCurrentUserApi,
  loginUserApi,
  logoutUserApi,
  registerUserApi
} from "../lib/api";

/* =========================================================
   Authentication Context (src/context/AuthContext.jsx)
   Stores the authenticated user in React state only.
   Actual session tokens live in secure HTTP-only cookies
   managed by FastAPI — never in localStorage.
========================================================= */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Ask FastAPI /auth/me whether the user has a valid HTTP-only session cookie
  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await fetchCurrentUserApi();
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async ({ email, password, expectedRole }) => {
    const loggedInUser = await loginUserApi({
      email,
      password,
      expected_role: expectedRole
    });
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async ({ fullName, email, password, confirmPassword }) => {
    const createdUser = await registerUserApi({
      full_name: fullName,
      email,
      password,
      confirm_password: confirmPassword
    });
    setUser(createdUser);
    return createdUser;
  };

  const logout = async () => {
    try {
      await logoutUserApi();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        isCustomer: user?.role === "customer",
        login,
        register,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
