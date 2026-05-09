// src/services/environment.js

// Base URLs
export const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// Play Store URL
export const playstoreUrl =
  process.env.NEXT_PUBLIC_PLAYSTORE_URL || "";

// Default headers
export const headers = {
  Accept: "application/json",
  "Content-Type": "application/json",
};

// Headers with token
export const headersToken = (token) => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});