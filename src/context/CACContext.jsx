import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';
import CryptoJS from 'crypto-js';
import { config } from "@/configs";
import { message } from 'antd';

const CACContext = createContext();

export function CACProvider({ children }) {
  const [cacRegistrations, setCacRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRegistration, setSelectedRegistration] = useState(null);

  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  const fetchRegistrations = async (status = '') => {
    const encryptedUser = localStorage.getItem('user');
    if (encryptedUser) {
      const userData = decryptData(encryptedUser);
      try {
        setIsLoading(true);
        const url = status && status !== 'all'
          ? `${config.apiBaseUrl}/${config.endpoints.cacRegistration}${userData.id}?status=${status}`
          : `${config.apiBaseUrl}/${config.endpoints.cacRegistration}${userData.id}`;
        const response = await axios.get(
          url,
          {
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );
        console.log(response.data);
        setCacRegistrations(response.data);
      } catch (error) {
        console.error("Error fetching registrations:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const selectRegistration = (registration) => {
    setSelectedRegistration(registration);
  };

  const updateRegistrationStatus = async (registrationId, status, adminNote) => {
    const encryptedUser = localStorage.getItem('user');
    if (!encryptedUser) {
      console.error("User not found");
      // Optionally show an error to the user
      return;
    }
    const payload = {
      status,
      adminNote,
      registrationId
    };
    console.log("Payload:", payload);
    const userData = decryptData(encryptedUser);
    try {
    const response = await axios.patch(
        `${config.apiBaseUrl}/${config.endpoints.cacFeedback}${userData.id}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
       message.success(`Registration status updated to ${status}`);
      console.log("Update response:", response.data);
      // Optimistically update the local state for a better UX
      setCacRegistrations(prev =>
        prev.map(reg => reg._id === registrationId ? { ...reg, status, adminNote } : reg)
      );
    } catch (error) {
      console.error("Error updating registration status:", error);
      // You might want to show an error to the user here
    }
  };

  return (
    <CACContext.Provider value={{
      cacRegistrations,
      isLoading,
      selectedRegistration,
      fetchRegistrations,
      selectRegistration,
      updateRegistrationStatus,
    }}>
      {children}
    </CACContext.Provider>
  );
}

export const useCAC = () => useContext(CACContext);