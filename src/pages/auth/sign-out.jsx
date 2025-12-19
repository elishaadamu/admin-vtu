import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sessionManager } from '@/utils/sessionManager';

export function SignOut() {
  const navigate = useNavigate();

  useEffect(() => {
    // Clear all session data
    sessionManager.clearSession();
    
    // Redirect to sign-in
    navigate('/auth/sign-in');
  }, [navigate]);

  return null; // This component doesn't render anything
}

export default SignOut;