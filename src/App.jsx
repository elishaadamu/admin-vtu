import { Routes, Route, Navigate } from "react-router-dom";
import { Dashboard, Auth } from "@/layouts";
import { SignIn } from "./pages/auth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import "./styles/index.css";
import { CACTemplate } from "@/pages/manualReg";
import { CACProvider } from './context/CACContext';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionManager } from './utils/sessionManager';

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = () => {
      if (localStorage.getItem('user') && !sessionManager.checkSessionValidity()) {
        // Session expired
        sessionManager.clearSession();
        navigate('/auth/sign-in');
      }
    };

    const updateActivity = () => {
      if (localStorage.getItem('user')) {
        sessionManager.setLoginTime();
      }
    };

    // Check session every minute
    const sessionChecker = setInterval(checkSession, 60000);

    // Update activity timestamp on user interactions
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(event => {
      window.addEventListener(event, updateActivity);
    });

    // Initial session check
    checkSession();

    // Cleanup
    return () => {
      clearInterval(sessionChecker);
      events.forEach(event => {
        window.removeEventListener(event, updateActivity);
      });
    };
  }, [navigate]);

  return (
    <CACProvider>
      <Routes>
        <Route 
          path="/dashboard/*" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/cac-template/*" 
          element={
            <ProtectedRoute>
              <CACTemplate />
            </ProtectedRoute>
          } 
        />
        <Route path="/auth/*" element={<Auth />} />
        <Route path="/auth/sign-in" element={<SignIn />} />
        <Route 
          path="*" 
          element={
            <Navigate to="/auth/sign-in" replace />
          } 
        />
      </Routes>
    </CACProvider>
  );
}

export default App;
