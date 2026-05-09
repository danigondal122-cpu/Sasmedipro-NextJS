"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import { useRouter } from "next/navigation";

import { ApiServices } from "../services/api_service";
import { ApiMethods } from "../services/api_methods";
import { UserModel } from "../models/UserModel";

// Create Context
const LoginContext = createContext(null);

// Provider
export const LoginProvider = ({ children }) => {
  const router = useRouter();

  // States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [token, setToken] = useState(null);

  const [user, setUser] = useState(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");

      return storedUser
        ? UserModel.fromJson(JSON.parse(storedUser))
        : null;
    }

    return null;
  });

  // Toggle password
  const togglePassword = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  // Login
  const login = async () => {
    setLoading(true);

    try {
      const response = await ApiServices.postApi(
        ApiMethods.login,
        { email, password },
        { isToken: false }
      );

      if (response.isSuccess) {
        const token = response.access_token;

        const loggedInUser = UserModel.fromJson({
          ...response.data,
          access_token: token,
        });

        localStorage.setItem(
          "user",
          JSON.stringify(loggedInUser.toJson())
        );

        localStorage.setItem("accessToken", token);

        setUser(loggedInUser);
        setToken(token);

        router.push("/");
      } else {
        throw new Error(response.message || "Login failed");
      }
    } catch (err) {
      console.error(err);

      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    setToken(null);
    setUser(null);

    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

    router.push("/login");
  };

  // Load token on refresh
  useEffect(() => {
    const storedToken = localStorage.getItem("accessToken");

    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  return (
    <LoginContext.Provider
      value={{
        email,
        setEmail,
        password,
        setPassword,
        isPasswordVisible,
        togglePassword,
        login,
        logout,
        loading,
        error,
        user,
        token,
      }}
    >
      {children}
    </LoginContext.Provider>
  );
};

// Custom hook
export const useLogin = () => {
  const context = useContext(LoginContext);

  if (!context) {
    throw new Error(
      "useLogin must be used inside LoginProvider"
    );
  }

  return context;
};