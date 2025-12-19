import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuHandler,
  MenuList,
  MenuItem,
  Chip,
  Select,
  Option,
} from "@material-tailwind/react";
import axios from 'axios';
import CryptoJS from 'crypto-js';
import { config } from "@/configs";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


export function PersonalisationPage() {
  const navigate = useNavigate();
  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;
  const [personalisations, setPersonalisations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPersonalisation, setSelectedPersonalisation] = useState(null);
  const [replyNote, setReplyNote] = useState('');
  const [modalStatus, setModalStatus] = useState('');
  const [selectedSerialNumber, setSelectedSerialNumber] = useState(null);
  const [userId, setUserId] = useState(null);
  const [slip, setSlip] = useState('');

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=800,width=1000');
    printWindow.document.write('<html><head><title>Personalisation Data</title>');
    printWindow.document.write(/*css*/`
      <style>
        @media print {
          @page {
            size: A4 landscape;
            margin: 1cm;
          }
          body {
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
          }
        }
        body { 
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          color: #333;
          line-height: 1.5;
        }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 12px; }
        th { 
          background-color: #f4f6f8;
          font-weight: 600;
        }
        tbody tr:nth-child(even) { background-color: #f9f9f9; }
        h1 { text-align: center; }
        /* ensure print-only cells are visible in printed output */
        .print-only { display: table-cell !important; }
        /* hide action column in print */
        .no-print { display: none !important; }
      </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write('<h1>Personalisation Data</h1>');
    const table = document.getElementById('personalisation-table');
    if (!table) {
      printWindow.document.write('<p>No data to print</p>');
    } else {
      // clone table so we don't mutate the page DOM
      const cloned = table.cloneNode(true);
      // remove any elements explicitly marked no-print from the clone
      cloned.querySelectorAll(".no-print").forEach(el => el.remove());
      printWindow.document.write(cloned.outerHTML);
    }
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  const handleOpenUpdateModal = (personalisation, serialNumber) => {
    setSelectedPersonalisation(personalisation);
    setReplyNote(personalisation.replyNote || '');
    setModalStatus(personalisation.status || '');
    setSelectedSerialNumber(serialNumber);
  };

  const handleCloseModal = () => {
    setSelectedPersonalisation(null);
    setReplyNote('');
    setModalStatus('');
    setSelectedSerialNumber(null);
    setSlip('');
  };

  const submitUpdate = async () => {
    if (!selectedPersonalisation) return;

    const payload = {
      replyNote: replyNote.trim(),
      status: modalStatus,
      serialNumber: selectedSerialNumber,
      slip: slip,
    };
    console.log("Update Payload:", payload);

    try {
       const encryptedUser = localStorage.getItem('user');
    
        const userData = decryptData(encryptedUser);
        
    

      await axios.put(
        `${config.apiBaseUrl}/${config.endpoints.updatePersonalisation}${userData.id}/${selectedPersonalisation._id}`,
        payload,
      );

      // Update local state
      setPersonalisations(prev => prev.map(item => 
        item._id === selectedPersonalisation._id 
          ? { ...item, replyNote: payload.replyNote, status: payload.status }
          : item
      ));

      handleCloseModal();
      toast.success("Personalisation updated successfully!");
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update personalisation.");
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'successful':
      case 'successfully':
        return 'green';
      case 'rejected':
        return 'red';
      case 'pending':
        return 'blue';
      default:
        return 'blue';
    }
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
        setUserId(userData.id);
        try {
          const response = await axios.get(
            `${config.apiBaseUrl}/${config.endpoints.personalisation}${userData.id}`,
            { headers: { 'Content-Type': 'application/json' } }
          );
          console.log("Fetched personalisations:", response.data);
          // Ensure that we are setting an array to the personalisations state
          const data = Array.isArray(response.data.personalizationRes) ? response.data.personalizationRes : [];
          setPersonalisations(data);
          console.log(data);
        } catch (error) {
          console.error("Error fetching personalisations:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchUserData();
  }, []);

  return (
    <div className="mt-12">
      <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} />
      {/* Reply Note Modal */}
      {selectedPersonalisation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <Typography variant="h6" className="mb-4">
              Reply Note for {selectedPersonalisation.nin || selectedPersonalisation.trackingId}
            </Typography>
            <div className="mb-4">
              <Select 
                label="Status" 
                value={modalStatus} 
                onChange={(val) => setModalStatus(val)}>
                <Option value="pending">Pending</Option>
                <Option value="successfully">Successfully</Option>
                <Option value="rejected">Rejected</Option>
              </Select>
            </div>
            <div className="mb-4">
              <label htmlFor="slip-upload" className="block text-sm font-medium text-gray-700 mb-1">
                Upload Slip (Image or PDF)
              </label>
              <input
                id="slip-upload"
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    if (file.size > 50 * 1024) { // 50KB size limit
                      toast.error("File size must not exceed 50KB.");
                      e.target.value = null; // Clear the file input
                      setSlip(''); // Clear the slip state
                      return;
                    }
                    const reader = new FileReader();
                    reader.onloadend = () => setSlip(reader.result);
                    reader.readAsDataURL(file);
                  }
                }}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
            <textarea
              value={replyNote}
              onChange={(e) => setReplyNote(e.target.value)}
              placeholder="Enter your reply note here..."
              className="w-full h-32 p-3 border border-gray-300 rounded-md resize-none"
            />
            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="outlined"
                color="red"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                color="blue"
                onClick={submitUpdate}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      <Card className="overflow-hidden xl:col-span-2 border border-blue-gray-100 shadow-sm">
        <CardHeader variant="gradient" color="gray" className="mt-3 p-6 flex justify-between items-center">
          <Typography variant="h6" color="white">
            Personalisation Data
          </Typography>
          {personalisations.length > 0 && (
            <Button onClick={handlePrint} color="white">Print Table</Button>
          )}
        </CardHeader>
        <CardBody className="overflow-x-scroll mt-10 px-0 pt-0 pb-2">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : personalisations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <p className="text-gray-500 text-lg font-medium">No registrations found</p>
            </div>
          ) : (
            <table id="personalisation-table" className="w-full min-w-[640px] table-auto">
              <thead>
                <tr>
                  {["S/N", "Tracking ID", "Phone Number", "Verify With", "Slip Layout", "Status", "Date", "Actions"].map((el) => (
                    <th 
                      key={el} 
                      className={`border-b border-blue-gray-50 py-3 px-6 text-left ${
                        el === 'Actions' ? 'no-print' : ''
                      }`}
                    >
                      <Typography variant="small" className="text-[11px] font-medium uppercase text-blue-gray-400">
                        {el}
                      </Typography>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {personalisations.map((personalisation, key) => (
                  <tr key={key}>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {key + 1}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {personalisation.trackingId}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {personalisation.phone}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {personalisation.verifyWith}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {personalisation.slipLayout}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Chip
                        variant="gradient"
                        color={getStatusColor(personalisation.status)}
                        value={personalisation.status}
                        className="text-xs font-medium text-center"
                      />
                    </td>
                    
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {new Date(personalisation.createdAt).toLocaleString()}
                      </Typography>
                    </td>
                    <td className="py-3 px-6 no-print">
                      <Button
                        variant="outlined"
                        size="sm"
                        onClick={() => handleOpenUpdateModal(personalisation, key + 1)}
                      >
                        Update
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

export default PersonalisationPage;