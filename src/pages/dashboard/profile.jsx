import React, { useEffect, useState } from "react";
import {
  Card,
  CardBody,
  Typography,
  Avatar,
  IconButton,
  Chip,
  CardHeader,
  Button,
} from "@material-tailwind/react";
import { Modal, Form, Input as AntInput, message } from 'antd';
const { TextArea } = AntInput;
import axios from "axios";
import { config } from "@/configs/api";
import CryptoJS from "crypto-js";
import admin from "@/assets/images/admin.png";
import superadmin from "@/assets/images/super-admin.png";
import {
  CurrencyDollarIcon,
  UsersIcon,
  CreditCardIcon,
  PencilIcon,
  TrashIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/solid";

const StatCard = ({ title, value, icon, color }) => (
  <div className={`bg-${color}-50 p-4 rounded-lg`}>
    <div className="flex items-center gap-4">
      <div className={`rounded-full p-2 bg-${color}-500`}>
        {icon}
      </div>
      <div>
        <Typography className="text-sm font-semibold text-blue-gray-600">
          {title}
        </Typography>
        <Typography variant="h5" color="blue-gray">
          {value}
        </Typography>
      </div>
    </div>
  </div>
);

export function Profile() {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [metrics, setMetrics] = useState({
    totalRevenue: 0,
    totalTransactions: 0,
    registeredUsers: 0
  });
  const [introText, setIntroText] = useState(null);
  const [isIntroModalVisible, setIsIntroModalVisible] = useState(false);
  const [isEditingIntro, setIsEditingIntro] = useState(false);
  const [introForm] = Form.useForm();
  const [messages, setMessages] = useState([]);
  const [isMessageModalVisible, setIsMessageModalVisible] = useState(false);
  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(null);
  const [messageForm] = Form.useForm();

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
    const fetchUserProfile = async () => {
      const encryptedUser = localStorage.getItem('user');
      if (encryptedUser) {
        const decryptedUser = decryptData(encryptedUser);
        
        try {
          setIsLoading(true);
          setError(null);
          const response = await axios.get(
            `${config.apiBaseUrl}/${config.endpoints.users}${decryptedUser.id}`,
            {
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${decryptedUser.token}`
              },
            }
          );

          // Handle response data as array
          const users = Array.isArray(response.data) ? response.data : [response.data];
          const currentUser = users.find(user => user.id === decryptedUser.id);
          
          if (currentUser) {
           
            setUserData(currentUser);
          } else {
            console.error('User not found in response:', response.data);
            setError("User not found");
          }
        } catch (error) {
          console.error('Fetch error details:', {
            message: error.message,
            response: error.response?.data
          });
          setError("Failed to fetch profile data");
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchUserProfile();
  }, []);

  useEffect(() => {
    const fetchMetrics = async () => {
      const encryptedUser = localStorage.getItem('user');
      if (encryptedUser) {
        const decryptedUser = decryptData(encryptedUser);
        
        try {
          const [transactionsRes, usersRes] = await Promise.all([
            axios.get(
              `${config.apiBaseUrl}/${config.endpoints.transactions}${decryptedUser.id}`,
              {
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${decryptedUser.token}`
                },
              }
            ),
            axios.get(
              `${config.apiBaseUrl}/${config.endpoints.users}${decryptedUser.id}`,
              {
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${decryptedUser.token}`
                },
              }
            )
          ]);

          const transactionData = Array.isArray(transactionsRes.data) ? transactionsRes.data : [];
          const userData = Array.isArray(usersRes.data) ? usersRes.data : [];

          setTransactions(transactionData);
          setMetrics({
            totalRevenue: transactionData.reduce((sum, t) => sum + (t.amount || 0), 0),
            totalTransactions: transactionData.length,
            registeredUsers: userData.length
          });

        } catch (error) {
          console.error('Error fetching metrics:', error);
        }
      }
    };

    fetchMetrics();
  }, []);

  useEffect(() => {
    const fetchIntroText = async () => {
      try {
        const response = await axios.get(`${config.apiBaseUrl}/${config.endpoints.introText}`);
        if (response.data) {
          setIntroText(response.data);
        }
      } catch (error) {
        if (error.response && error.response.status !== 404) {
          console.error('Error fetching intro text:', error);
        }
      }
    };
    fetchIntroText();
  }, []);

  const showIntroModal = (editing) => {
    setIsEditingIntro(editing);
    if (editing && introText) {
      introForm.setFieldsValue({ text: introText.text });
    } else {
      introForm.resetFields();
    }
    setIsIntroModalVisible(true);
  };

  const handleIntroModalCancel = () => {
    setIsIntroModalVisible(false);
  };

  const handleIntroModalOk = async () => {
    try {
      const values = await introForm.validateFields();
      const encryptedUser = localStorage.getItem('user');
      if (!encryptedUser) {
        message.error("You must be logged in to perform this action.");
        return;
      }
      const decryptedUser = decryptData(encryptedUser);

      // PATCH for update
      const response = await axios.patch(
        `${config.apiBaseUrl}/${config.endpoints.introText}${introText._id}`,
        { text: values.text }
      );
      setIntroText(response.data);
      message.success("Intro text updated successfully!");
      setIsIntroModalVisible(false);
    } catch (error) {
      console.error("Failed to save intro text:", error);
      message.error(error.response?.data?.message || "Failed to save intro text.");
    }
  };

  // Message Management Effects and Handlers
  useEffect(() => {
    const fetchMessages = async () => {
      if (userData?.role !== 'super-admin') return;
      try {
        const response = await axios.get(`${config.apiBaseUrl}/${config.endpoints.getMessages}`);
        console.log("Fetched messages:", response.data);
        setMessages(response.data.data || []);
      } catch (error) {
        console.error("Failed to fetch messages:", error);
        message.error("Failed to fetch messages.");
      }
    };

    if (userData) {
      fetchMessages();
    }
  }, [userData]);

  const showMessageModal = (editing = false, msg = null) => {
    setIsEditingMessage(editing);
    setCurrentMessage(msg);
    if (editing && msg) {
      messageForm.setFieldsValue({ message: msg.message });
    } else {
      messageForm.resetFields();
    }
    setIsMessageModalVisible(true);
  };

  const handleMessageModalCancel = () => {
    setIsMessageModalVisible(false);
    setCurrentMessage(null);
    messageForm.resetFields();
  };

  const handleMessageModalOk = async () => {
    try {
      const values = await messageForm.validateFields();
      const encryptedUser = localStorage.getItem('user');
      if (!encryptedUser) {
        message.error("You must be logged in to perform this action.");
        return;
      }
      const decryptedUser = decryptData(encryptedUser);

      if (isEditingMessage && currentMessage) {
        // Update message
        const payload = {
          newMessage: values.message,
          messageId: currentMessage._id
        };
        console.log("Payload for updating message:", payload);
        const response = await axios.put(
          `${config.apiBaseUrl}/${config.endpoints.updateMessage}${decryptedUser.id}`,
          payload,
        );
        setMessages(messages.map(m => m._id === currentMessage._id ? response.data.data : m));
        message.success("Message updated successfully!");
      } else {
        // Create message
        const payload = { message: values.message };
        console.log("Payload for creating message:", payload);
        const response = await axios.post(
          `${config.apiBaseUrl}/${config.endpoints.addMessage}`,
          payload,
        );
        setMessages([...messages, response.data.data]);
        message.success("Message created successfully!");
      }
      handleMessageModalCancel();
    } catch (error) {
      console.error("Failed to save message:", error);
      message.error(error.response?.data?.message || "Failed to save message.");
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      const encryptedUser = localStorage.getItem('user');
      if (!encryptedUser) {
        message.error("You must be logged in to perform this action.");
        return;
      }
      const decryptedUser = decryptData(encryptedUser);
      const payload = { messageId };
      console.log("Payload for deleting message:", payload);
      const response = await axios.delete(
        `${config.apiBaseUrl}/${config.endpoints.deleteMessage}${decryptedUser.id}/${messageId}`,
        
      )
      setMessages(messages.filter(m => m._id !== messageId));
    
      console.log("Message deleted successfully:", response.data);
    
      message.success("Message deleted successfully!");
    } catch (error) {
      console.error("Failed to delete message:", error);
      message.error(error.response?.data?.message || "Failed to delete message.");
    }
  };

  const MessageItem = ({ msg }) => (
    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-gray-50/50">
      <Typography className="text-sm font-normal text-blue-gray-700">
        {msg.message}
      </Typography>
      <div className="flex items-center gap-2">
        <IconButton variant="text" color="blue-gray" size="sm" onClick={() => showMessageModal(true, msg)}>
          <PencilIcon className="h-4 w-4" />
        </IconButton>
        <IconButton variant="text" color="red" size="sm" onClick={() => handleDeleteMessage(msg._id)}>
          <TrashIcon className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  );


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Typography>Loading profile...</Typography>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Typography color="red">{error}</Typography>
      </div>
    );
  }

  return (
    <div className="mt-8">
      {/* Profile Header */}
      <div className="relative h-72 w-full overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-blue-400 bg-cover bg-center">
        <div className="absolute inset-0 h-full w-full bg-gray-900/75" />
      </div>

      {/* Profile Card */}
      <Card className="mx-3 -mt-32 mb-6 lg:mx-4 border border-blue-gray-100">
        <CardBody className="p-4">
          <div className="mb-10 flex items-center gap-6">
            <Avatar
              src={
                userData?.role === "admin" 
                  ? admin 
                  : userData?.role === "super-admin" 
                    ? superadmin 
                    : "/img/default-avatar.png"
              }
              alt="profile-picture"
              size="xxl"
              className="rounded-lg object-contain shadow-lg ring-4 ring-blue-500/30"
            />
            <div>
              <Typography variant="h4" color="blue-gray" className="mb-1">
                {userData?.firstName} {userData?.lastName}
              </Typography>
              <Typography variant="lead" color="blue-gray" className="font-normal opacity-80">
                {userData?.role === "admin" ? "Administrator" : userData?.role === "super-admin" ? "Super Administrator" : "User"}
              </Typography>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <StatCard
              title="Total Revenue"
              value={`₦${metrics.totalRevenue.toLocaleString()}`}
              icon={<CurrencyDollarIcon className="h-6 w-6 text-white" />}
              color="green"
            />
            <StatCard
              title="Transactions"
              value={metrics.totalTransactions.toLocaleString()}
              icon={<CreditCardIcon className="h-6 w-6 text-white" />}
              color="blue"
            />
            <StatCard
              title="Users"
              value={metrics.registeredUsers.toLocaleString()}
              icon={<UsersIcon className="h-6 w-6 text-white" />}
              color="purple"
            />
            <StatCard
              title="Available Balance"
              value={`₦${userData?.balance?.toLocaleString()}`}
              icon={<CurrencyDollarIcon className="h-6 w-6 text-white" />}
              color="orange"
            />
          </div>

          {/* Profile Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
              <CardHeader variant="gradient" color="blue" className="mb-4 p-4">
                <Typography variant="h6" color="white">
                  Profile Information
                </Typography>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  {[
                    { label: "Email", value: userData?.email },
                    { label: "Phone", value: userData?.phone },
                    { label: "Role", value: userData?.role },
                    
                  ].map((item) => (
                    <div key={item.label}>
                      <Typography className="text-sm font-semibold text-blue-gray-500">
                        {item.label}
                      </Typography>
                      <Typography className="text-sm font-normal">
                        {item.value}
                      </Typography>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader variant="gradient" color="blue" className="mb-4 p-4">
                <Typography variant="h6" color="white">
                  Recent Transactions
                </Typography>
              </CardHeader>
              <CardBody>
                {transactions.length === 0 ? (
                  <Typography className="text-center text-gray-500">
                    No recent transactions
                  </Typography>
                ) : (
                  <div className="space-y-4">
                    {transactions.slice(0, 5).map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-blue-gray-50/50"
                      >
                        <div>
                          <Typography className="text-sm font-semibold text-blue-gray-700">
                            {transaction.description}
                          </Typography>
                          <Typography className="text-xs text-blue-gray-500">
                            {new Date(transaction.createdAt).toLocaleString()}
                          </Typography>
                        </div>
                        <Chip
                          value={`₦${transaction.amount?.toLocaleString()}`}
                          color={transaction.status === "success" ? "green" : "red"}
                          variant="gradient"
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </CardBody>
      </Card>

     

      {userData?.role === 'super-admin' && (
        <Card className="mt-6">
          <CardHeader variant="gradient" color="blue" className="my-4 p-4 flex justify-between items-center">
            <Typography variant="h6" color="white">
              Broadcast Messages
            </Typography>
            <Button color="white" size="sm" onClick={() => showMessageModal(false)}>
              Add New
            </Button>
          </CardHeader>
          <CardBody>
            {messages.length > 0 ? (
              <div className="space-y-2">
                {messages.map((msg) => (
                  <MessageItem key={msg._id} msg={msg} />
                ))}
              </div>
            ) : (
              <Typography className="text-center text-gray-500">
                No messages have been set.
              </Typography>
            )}
          </CardBody>
        </Card>
      )}


      <Modal
        title={isEditingIntro ? "Edit Intro Text" : "Add Intro Text"}
        open={isIntroModalVisible}
        onOk={handleIntroModalOk}
        onCancel={handleIntroModalCancel}
        okText="Save"
      >
        <Form form={introForm} layout="vertical" name="intro_text_form">
          <Form.Item
            name="text"
            rules={[{ required: true, message: 'Please input the intro text!' }]}
          >
            <TextArea rows={6} placeholder="Enter the intro text here..." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={isEditingMessage ? "Edit Message" : "Add New Message"}
        open={isMessageModalVisible}
        onOk={handleMessageModalOk}
        onCancel={handleMessageModalCancel}
        okText="Save"
      >
        <Form form={messageForm} layout="vertical" name="message_form">
          <Form.Item name="message" rules={[{ required: true, message: 'Please input the message!' }]}>
            <TextArea rows={4} placeholder="Enter the broadcast message here..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default Profile;
