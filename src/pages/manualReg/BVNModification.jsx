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


export function BVNModification() {
  const navigate = useNavigate();
  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;
  const [validations, setValidations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedValidation, setSelectedValidation] = useState(null);
  const [replyNote, setReplyNote] = useState('');
  const [modalStatus, setModalStatus] = useState('');
  const [selectedSerialNumber, setSelectedSerialNumber] = useState(null);
  const [userId, setUserId] = useState(null);

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  const generatePrintableTable = () => {
    const headers = [
      "S/N", "NIN", "BVN", "Change Type", "Institution", "Status", "Date",
      "First Name", "Middle Name", "Last Name", "Phone", "DOB",
      "Address", "LGA", "State"
    ];

    const headerHtml = `<thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>`;

    const rowsHtml = validations.map((v, index) => {
      const rowData = {
        "S/N": index + 1,
        "NIN": v.nin,
        "BVN": v.bvn,
        "Change Type": v.changeType,
        "Institution": v.institutionType,
        "Status": v.status,
        "Date": v.createdAt ? new Date(v.createdAt).toLocaleString() : undefined,
        "First Name": '',
        "Middle Name": '',
        "Last Name": '',
        "Phone": '',
        "DOB": '',
        "Address": '',
        "LGA": '',
        "State": ''
      };

      switch (v.changeType) {
        case 'name':
          rowData["First Name"] = v.firstName;
          rowData["Middle Name"] = v.middleName;
          rowData["Last Name"] = v.lastName;
          break;
        case 'phone':
          rowData["Phone"] = v.phone;
          break;
        case 'dob':
          rowData["DOB"] = v.dob;
          break;
        case 'address':
          rowData["Address"] = v.address;
          rowData["LGA"] = v.localGovernment;
          rowData["State"] = v.state;
          break;
        default:
          break;
      }

      return `<tr>${headers.map(header => `<td>${rowData[header] || '-'}</td>`).join('')}</tr>`;
    }).join('');

    return `<table id="validation-table-print">${headerHtml}<tbody>${rowsHtml}</tbody></table>`;
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=800,width=1000');
    printWindow.document.write('<html><head><title>BVN Modification Data</title>');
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
    printWindow.document.write('<h1>BVN Modification Data</h1>');
    if (validations.length === 0) {
      printWindow.document.write('<p>No data to print</p>');
    } else {
      printWindow.document.write(generatePrintableTable());
    }
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.print();
  };

  const handleOpenUpdateModal = (validation, serialNumber) => {
    setSelectedValidation(validation);
    setReplyNote(validation.replyNote || '');
    setModalStatus(validation.status || '');
    setSelectedSerialNumber(serialNumber);
  };

  const handleCloseModal = () => {
    setSelectedValidation(null);
    setReplyNote('');
    setModalStatus('');
    setSelectedSerialNumber(null);
  };

  const submitUpdate = async () => {
    if (!selectedValidation) return;

    const payload = {
      replyNote: replyNote.trim(),
      status: modalStatus,
      serialNumber: selectedSerialNumber,
    };
    console.log("Update Payload:", payload);

    try {
       const encryptedUser = localStorage.getItem('user');
    
        const userData = decryptData(encryptedUser);
        
    

      await axios.put(
        `${config.apiBaseUrl}/${config.endpoints.updateBVNModification}${userData.id}/${selectedValidation._id}`,
        payload,
      );

      // Update local state
      setValidations(prev => prev.map(item => 
        item._id === selectedValidation._id 
          ? { ...item, replyNote: payload.replyNote, status: payload.status }
          : item
      ));

      handleCloseModal();
      toast.success("BVN Modification updated successfully!");
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update BVN Modification.");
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
            `${config.apiBaseUrl}/${config.endpoints.BVNModificationHistory}${userData.id}`,
            { headers: { 'Content-Type': 'application/json' } }
          );
          console.log("Fetched validations:", response.data);
          setValidations(response.data.submissions || []    );
          console.log(response.data);
        } catch (error) {
          console.error("Error fetching validations:", error);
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
      {selectedValidation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <Typography variant="h6" className="mb-4">
              Reply Note for {selectedValidation.nin}
            </Typography>
            <div className="mb-4">
              <Select 
                label="Status" 
                value={modalStatus} 
                onChange={(val) => setModalStatus(val)}>
                <Option value="pending">Pending</Option>
                <Option value="successfully">Successful</Option>
                <Option value="rejected">Rejected</Option>
              </Select>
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
            BVN Modification Data
          </Typography>
          {validations.length > 0 && (
            <Button onClick={handlePrint} color="white">Print Table</Button>
          )}
        </CardHeader>
        <CardBody className="overflow-x-scroll mt-10 px-0 pt-0 pb-2">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : validations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64">
              <p className="text-gray-500 text-lg font-medium">No registrations found</p>
            </div>
          ) : (
            <table id="validation-table" className="w-full min-w-[640px] table-auto">
              <thead>
                <tr>
                  {["S/N", "NIN", "BVN", "Change Type", "Details", "Institution", "Status", "Date", "Actions"].map((el) => (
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
                {validations.map((validation, key) => (
                  <tr key={key}>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {key + 1}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {validation.nin}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {validation.bvn}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {validation.changeType}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {validation.changeType === 'name' && `${validation.firstName} ${validation.lastName}`}
                        {validation.changeType === 'phone' && validation.phone}
                        {validation.changeType === 'dob' && validation.dob}
                        {validation.changeType === 'address' && 
                          `${validation.address}, ${validation.localGovernment}, ${validation.state}`
                        }
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {validation.institutionType}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Chip
                        variant="gradient"
                        color={getStatusColor(validation.status)}
                        value={validation.status}
                        className="text-xs font-medium text-center"
                      />
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {new Date(validation.createdAt).toLocaleString()}
                      </Typography>
                    </td>
                    <td className="py-3 px-6 no-print">
                      <Button
                        variant="outlined"
                        size="sm"
                        onClick={() => handleOpenUpdateModal(validation, key + 1)}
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

export default BVNModification;