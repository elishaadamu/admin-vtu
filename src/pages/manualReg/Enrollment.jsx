import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import CryptoJS from 'crypto-js';
import { config } from "@/configs";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
} from "@material-tailwind/react";


export function Enrollment() {
  const navigate = useNavigate();
  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  const handlePrint = (registration) => {
    navigate('/auth/enrollment-print', { state: { registration } });
  };
  useEffect(() => {
    setIsLoading(true);
    setTimeout(() => {
    
      setIsLoading(false);
    }, 1000); // Simulate network delay
    const fetchUserData = async () => {
      const encryptedUser = localStorage.getItem('user');
      if (encryptedUser) {
        const userData = decryptData(encryptedUser);
        try {
          const response = await axios.get(
            `${config.apiBaseUrl}/${config.endpoints.enrollment}${userData.id}`,
            { headers: { 'Content-Type': 'application/json' } }
          );
          console.log(response.data);
            setEnrollments(response.data);
        } catch (error) {
          console.error("Error fetching enrollments:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchUserData();
  }, []);

  return (
    <div className="mt-12">
      <Card className="overflow-hidden xl:col-span-2 border border-blue-gray-100 shadow-sm">
        <CardHeader variant="gradient" color="gray" className="mt-3 p-6 flex justify-between items-center">
          <Typography variant="h6" color="white">
            Enrollment Data
          </Typography>
        </CardHeader>
        <CardBody className="overflow-x-scroll mt-10 px-0 pt-0 pb-2">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : enrollments.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <p className="text-gray-500 text-lg font-medium">No enrollments found</p>
            </div>
          ) : (
            <table id="enrollment-table" className="w-full min-w-[640px] table-auto">
              <thead>
                <tr>
                  {["S/N", "Name",  "Date", "Action"].map((el) => (
                    <th key={el} className="border-b border-blue-gray-50 py-3 px-6 text-left">
                      <Typography variant="small" className="text-[11px] font-medium uppercase text-blue-gray-400">
                        {el}
                      </Typography>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {enrollments.map((registration, key) => (
                  <tr key={key}>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {key + 1}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {`${registration.surname} ${registration.firstName} ${registration.middleName}`}
                      </Typography>
                    </td>
                   
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {new Date(registration.createdAt).toLocaleDateString()}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Button color="blue" size="sm" onClick={() => handlePrint(registration)}>
                        Print
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
        </div>
  );
}

export default Enrollment;