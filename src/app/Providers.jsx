"use client";

import { LoginProvider } from "@/contexts/LoginContext";

export default function Providers({ children }) {
  return <LoginProvider>{children}</LoginProvider>;
}