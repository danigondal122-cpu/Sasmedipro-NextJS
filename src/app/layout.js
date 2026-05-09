//import "./globals.css";
import "../assets/css/index.css"
import { LoginProvider } from "../contexts/LoginContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <LoginProvider>{children}</LoginProvider>
      </body>
    </html>
  );
}