import { Navigate } from "react-router-dom";
import { sessionManager } from "@/utils/sessionManager";

export function ProtectedRoute({ children }) {
  const isAuthenticated = () => {
    const userId = localStorage.getItem('user');
    if (!userId) return false;

    // Check and update session validity
    return sessionManager.checkSessionValidity();
  };

  if (!isAuthenticated()) {
    sessionManager.clearSession();
    return <Navigate to="/auth/sign-in" replace />;
  }

  return children;
}