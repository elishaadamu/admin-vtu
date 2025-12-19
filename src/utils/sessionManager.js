export const SESSION_DURATION = 3600000; // 1 hour in milliseconds

export const sessionManager = {
  setLoginTime: () => {
    const timestamp = Date.now().toString();
    localStorage.setItem('lastActivity', timestamp);
  },

  checkSessionValidity: () => {
    const lastActivity = localStorage.getItem('lastActivity');
    const userId = localStorage.getItem('user');

    // If there's no user data, session is invalid
    if (!userId) return false;

    // If there's user data but no activity timestamp, set it now
    if (userId && !lastActivity) {
      sessionManager.setLoginTime();
      return true;
    }

    const currentTime = Date.now();
    const timeSinceLastActivity = currentTime - parseInt(lastActivity);
    const isValid = timeSinceLastActivity < SESSION_DURATION;
    
    // If session is still valid, update the activity timestamp
    if (isValid) {
      sessionManager.setLoginTime();
    }

    return isValid;
  },

  getTimeRemaining: () => {
    const lastActivity = localStorage.getItem('lastActivity');
    if (!lastActivity) return 0;

    const currentTime = Date.now();
    const timeSinceLastActivity = currentTime - parseInt(lastActivity);
    return Math.max(0, SESSION_DURATION - timeSinceLastActivity);
  },

  clearSession: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('lastActivity');
    localStorage.removeItem('showWelcomeModal');
  }
};