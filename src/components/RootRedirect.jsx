import { useNavigate } from "react-router-dom";
import { useLogin } from "../contexts/login_context";
import { findFirstAccessibleRoute } from "../heplers/permissions_helper";
import { useEffect } from "react";

export function RootRedirect() {
  const navigate = useNavigate();
  const { user } = useLogin();

  useEffect(() => {
    // ❌ No user OR no permissions → go login
    if (!user || !user.permissions || !Array.isArray(user.permissions)) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const firstRoute = findFirstAccessibleRoute(user.permissions);

      if (firstRoute) {
        navigate(firstRoute, { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.error("RootRedirect error:", error);
      navigate("/login", { replace: true });
    }
  }, [user, navigate]);

  return null;
}