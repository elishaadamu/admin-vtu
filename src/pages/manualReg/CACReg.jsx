import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCAC } from '@/context/CACContext';
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
  Menu,
  MenuHandler,
  MenuList,
  MenuItem,
} from "@material-tailwind/react";
import { Modal, Input as AntInput, Form, message } from 'antd';
const { TextArea } = AntInput;

import axios from 'axios';
import CryptoJS from 'crypto-js';
import { config } from "@/configs";

const DocumentsDownloadMenu = ({ registration }) => {
  const documents = [
    { label: 'NIN', url: registration.ninUpload?.url },
    { label: 'ID Card', url: registration.idCard?.url },
    { label: 'Passport', url: registration.passport?.url },
    { label: 'Signature', url: registration.signature?.url },
  ].filter(doc => doc.url); // Filter out documents that don't have a URL

  if (documents.length === 0) {
    return <Typography className="text-xs font-normal text-blue-gray-400">No Documents</Typography>;
  }

  return (
    <Menu placement="bottom-start">
      <MenuHandler>
        <Button variant="outlined" size="sm">Documents</Button>
      </MenuHandler>
      <MenuList>
        {documents.map((doc) => (
          <MenuItem key={doc.label}>
            <a href={doc.url} download className="w-full h-full block">Download {doc.label}</a>
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  );
};

const StatusUpdateMenu = ({ registration, onUpdate, onOpenModal }) => {
  const handleUpdateClick = (status) => {
    onOpenModal(registration, status);
  };

  return (
    <Menu placement="bottom-start">
      <MenuHandler>
        <Button variant="filled" color="blue" size="sm">Update</Button>
      </MenuHandler>
      <MenuList>
        <MenuItem onClick={() => handleUpdateClick('pending')}>
          Mark as Pending
        </MenuItem>
        <MenuItem onClick={() => handleUpdateClick('completed')}>
          Mark as Completed
        </MenuItem>
       
        <MenuItem onClick={() => handleUpdateClick('processing')}>
          Mark as Processing
        </MenuItem>
      </MenuList>
    </Menu>
  );
};

export function CACReg() {
  const { cacRegistrations, isLoading, fetchRegistrations, selectRegistration, updateRegistrationStatus } = useCAC();
  const [statusFilter, setStatusFilter] = useState('all');
  const [isNoteModalVisible, setIsNoteModalVisible] = useState(false);
  const [selectedRegForUpdate, setSelectedRegForUpdate] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [form] = Form.useForm();

  const navigate = useNavigate();
  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  useEffect(() => {
    // Assuming fetchRegistrations can take a status filter.
    // Pass 'all' or an empty string if your API expects that for no filter.
    fetchRegistrations(statusFilter === 'all' ? '' : statusFilter);
  }, [statusFilter]);

  const handlePrint = (registration) => {
    selectRegistration(registration);
    navigate('/cac-template');
  };

  const handleOpenNoteModal = (registration, status) => {
    setSelectedRegForUpdate(registration);
    setNewStatus(status);
    form.setFieldsValue({ adminNote: registration.adminNote || '' });
    setIsNoteModalVisible(true);
  };

  const handleNoteModalOk = async () => {
    try {
      const values = await form.validateFields();
      await updateRegistrationStatus(selectedRegForUpdate._id, newStatus, values.adminNote);
     
      setIsNoteModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error("Failed to update status:", error);
      message.error("Failed to update status.");
    }
  };

  return (
    <div className="mt-12">
      <Card className="overflow-hidden xl:col-span-2 border border-blue-gray-100 shadow-sm">
        <CardHeader variant="gradient" color="gray" className="mt-3 p-6">
          <div className="flex justify-between items-center">
            <Typography variant="h6" color="white">
              CAC Registrations Data
            </Typography>
            {/* <div className="w-[8rem]">
              <Menu>
                <MenuHandler>
                  <Button variant="outlined" color="white">Filter: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}</Button>
                </MenuHandler>
                <MenuList>
                  <MenuItem onClick={() => setStatusFilter('all')}>All</MenuItem>
                  <MenuItem onClick={() => setStatusFilter('pending')}>Pending</MenuItem>
                  <MenuItem onClick={() => setStatusFilter('completed')}>Completed</MenuItem>
                  <MenuItem onClick={() => setStatusFilter('processing')}>Processing</MenuItem>
                </MenuList>
              </Menu>
            </div> */}
          </div>
        </CardHeader>
        <CardBody className="overflow-x-scroll mt-10 px-0 pt-0 pb-2">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : cacRegistrations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <p className="text-gray-500 text-lg font-medium">No registrations found</p>
            </div>
          ) : (
            <table className="w-full min-w-[640px] table-auto">
              <thead>
                <tr>
                  {["Name", "Phone", "Email", "Status",  "Update", "Documents", "Actions"].map((el) => (
                    <th key={el} className="border-b border-blue-gray-50 py-3 px-6 text-left">
                      <Typography variant="small" className="text-[11px] font-medium uppercase text-blue-gray-400">
                        {el}
                      </Typography>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cacRegistrations.map((registration, key) => {
                  const { status } = registration;

                  return (
                  <tr key={key}>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {`${registration.surname} ${registration.firstName} ${registration.otherName}`}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {registration.phoneNumber}
                      </Typography>
                    </td>
                    <td className="py-3 px-6">
                      <Typography className="text-xs font-normal text-blue-gray-600">
                        {registration.email}
                      </Typography>
                    </td>
                    
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-4">
                        <div className={`w-fit px-2 py-1 rounded-full text-xs font-medium ${
                          status === 'completed'
                            ? 'bg-green-100 text-green-800' // Completed
                            : status === 'pending' ? 'bg-yellow-100 text-yellow-800' // Pending
                            : status === 'processing' ? 'bg-blue-100 text-blue-800' // Processing
                            : 'bg-red-100 text-red-800' // Queried, Declined, etc.
                        }`}>
                          {status}
                        </div>
                        
                      </div>
                      </td>
                     
                      <td className="py-3 px-6">
                        <StatusUpdateMenu registration={registration} onUpdate={updateRegistrationStatus} onOpenModal={handleOpenNoteModal} />
                      </td>
                    <td className="py-3 px-6">
                      <DocumentsDownloadMenu registration={registration} />
                    </td>
                    <td className="py-3 px-6">
                      <Button
                        color="blue"
                        size="sm"
                        onClick={() => handlePrint(registration)}
                      >
                        Print
                      </Button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
      <Modal
        title={`Update Status to "${newStatus}"`}
        open={isNoteModalVisible}
        onOk={handleNoteModalOk}
        onCancel={() => setIsNoteModalVisible(false)}
        okText="Update"
        cancelText="Cancel"
      >
        <Form form={form} layout="vertical" name="admin_note_form">
          <Form.Item
            name="adminNote"
            label="Admin Note"
            rules={[
              {
                required: newStatus === 'queried' || newStatus === 'declined',
                message: 'An admin note is required for this status.',
              },
            ]}
          >
            <TextArea rows={4} placeholder="Add a note for the user (optional for pending/completed)" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default CACReg;