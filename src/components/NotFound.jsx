import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        background: "#f8f9fa",
      }}
    >
      <h1 style={{ fontSize: "80px", margin: 0 }}>404</h1>
      <h2 style={{ marginTop: "10px" }}>Page Not Found</h2>
      <p style={{ color: "#666", marginBottom: "20px" }}>
        The page you are looking for does not exist.
      </p>

      <button
        onClick={() => navigate("/")}
        style={{
          padding: "10px 20px",
          border: "none",
          background: "#1976d2",
          color: "white",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Go to Website
      </button>
    </div>
  );
}