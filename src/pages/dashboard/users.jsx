import React, { useEffect, useState } from "react";
import axios from "axios";
import CryptoJS from "crypto-js";
import { config } from "@/configs";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Avatar,
  Chip,
  Tooltip,
  Progress,
  IconButton,
  Menu,
  MenuHandler,
  MenuList,
  MenuItem,
  Input,
  Button,
} from "@material-tailwind/react";
import { EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import { authorsTableData, projectsTableData } from "@/data";
import Swal from 'sweetalert2';
import { Modal, Form, message } from 'antd';

const ITEMS_PER_PAGE = 10;

export function Tables() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isFundModalVisible, setIsFundModalVisible] = useState(false);
  const [isDebitModalVisible, setIsDebitModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form] = Form.useForm();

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
    const fetchUserData = async () => {
      const encryptedUser = localStorage.getItem('user');
      if (encryptedUser) {
        const userData = decryptData(encryptedUser);
        
        try {
          setIsLoading(true);
          setError(null);
          const response = await axios.get(
            `${config.apiBaseUrl}/${config.endpoints.users}${userData.id}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
          );
          console.log('Fetch response:', response);
          setUsers(response.data);
        } catch (error) {
          console.error('Fetch error details:', {
            message: error.message,
            response: error.response?.data
          });
          setError("Failed to fetch users");
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchUserData();
  }, []);
    
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Update the handleDeleteUser function
  const handleDeleteUser = async (userId) => {

    
    const userToDelete = users.find(user => user.id === userId);


    if (userToDelete.role === "super-admin") {
      Swal.fire({
        icon: 'error',
        title: 'Cannot Delete Super Admin',
        text: 'Super admin users cannot be deleted from the system',
        confirmButtonColor: '#3085d6',
        customClass: {
          confirmButton: 'swal2-button',
        }
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      customClass: {
        confirmButton: 'swal2-button',
        cancelButton: 'swal2-button'
      }
    });

    if (result.isConfirmed) {
      try {
        const encryptedUser = localStorage.getItem('user');
        const loggedInUser = decryptData(encryptedUser);

        const response = await axios.delete(
          `${config.apiBaseUrl}/${config.endpoints.deleteUsers}${loggedInUser.id}`,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${loggedInUser.token}`
            },
            data: { userId }
          }
        );
     
        if (response.status === 200) {
          setUsers(users.filter(user => user.id !== userId));
          
          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'User has been deleted successfully.',
            confirmButtonColor: '#3085d6',
          });
        }
      } catch (error) {
        console.error('Delete error details:', {
          message: error.message,
          response: error.response?.data
        });
        
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Failed to delete user. Please try again.',
          confirmButtonColor: '#3085d6',
        });
      }
    }
  };

  const handleUpdateUser = async (user) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleModalOk = async (values) => {
    try {
      const encryptedUser = localStorage.getItem('user');
      const loggedInUser = decryptData(encryptedUser);

      const payload = {
        userId: editingUser.id, // Use editingUser.id instead of users.id
        ...values // Spread the form values directly
      };

     
      
      const response = await axios.patch(
        `${config.apiBaseUrl}/${config.endpoints.updateUser}${loggedInUser.id}`,
        payload, // Send payload directly, not wrapped in another object
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${loggedInUser.token}` // Add authorization header
          }
        }
      );

      if (response.status === 200) {
        // Update local state
        setUsers(users.map(u => 
          u.id === editingUser.id ? { ...u, ...values } : u
        ));
        
        setIsModalOpen(false);
        setEditingUser(null);

        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: 'User details updated successfully',
          confirmButtonColor: '#3085d6',
        });
      }
    } catch (error) {
      console.error('Update error details:', {
        message: error.message,
        response: error.response?.data
      });
      
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: error.response?.data?.message || 'Failed to update user details',
        confirmButtonColor: '#3085d6',
      });
    }
  };

  const showFundModal = (user) => {
    setSelectedUser(user);
    setIsFundModalVisible(true);
  };

  // First update the showDebitModal function to check for admin users
  const showDebitModal = (user) => {
    if (user.role === "super-admin") {
      Swal.fire({
        icon: 'error',
        title: 'Access Denied',
        text: 'Admin accounts cannot be debited directly',
        confirmButtonColor: '#3085d6',
        customClass: {
          confirmButton: 'swal2-button'
        }
      });
      return;
    }
    setSelectedUser(user);
    setIsDebitModalVisible(true);
  };

  const handleFundUser = async (values) => {
    try {
      const encryptedUser = localStorage.getItem('user');
      const loggedInUser = decryptData(encryptedUser);

      const payload = {
        amount: Number(values.amount),
        userId: selectedUser.id,
        phone: values.phone
      };
      
      const response = await axios.post(
        `${config.apiBaseUrl}/${config.endpoints.addBalance}${loggedInUser.id}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
      console.log('Fund response:', response);  
      
      if (response.status === 200) {
        message.success('User funded successfully');
        setIsFundModalVisible(false);
        form.resetFields();
        // Refresh user data to show updated balance
        fetchUserData();
      }
    } catch (error) {
     if (error.response && error.response.status === 400 || error.response.status === 500 || error.response.status === 404) {
        message.error('Error sending funds: ');
        console.error('Error details:', {
          message: error.message,
          response: error.response?.data
        });
      }
    }
  };

  // Update the handleDebitUser function
  const handleDebitUser = async (values) => {
    try {
      const encryptedUser = localStorage.getItem('user');
      const loggedInUser = decryptData(encryptedUser);

      const payload = {
        amount: Number(values.amount),
        userId: selectedUser.id,
        phone: values.phone
      };

      const response = await axios.post(
        `${config.apiBaseUrl}/${config.endpoints.debitUser}${loggedInUser.id}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${loggedInUser.token}`
          }
        }
      );

      if (response.status === 200) {
        message.success('User debited successfully');
        setIsDebitModalVisible(false);
        form.resetFields();
        // Refresh user data to show updated balance
        fetchUserData();
      }
    } catch (error) {
      if (error.response && (error.response.status === 400 || error.response.status === 500 || error.response.status === 404)) {
        message.error('Error debiting user: ' + (error.response?.data?.message || 'Something went wrong'));
        console.error('Error details:', {
          message: error.message,
          response: error.response?.data
        });
      }
    }
  };

  // Add these functions after your existing handler functions

  const handleUpgradeUser = async (user) => {
    // Check if logged in user is super-admin
    const encryptedUser = localStorage.getItem('user');
    const loggedInUser = decryptData(encryptedUser);

    
    
    if (loggedInUser.role !== "super-admin") {
      Swal.fire({
        icon: 'error',
        title: 'Access Denied',
        text: 'Only super admins can upgrade users',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    // Confirm before upgrading
    const result = await Swal.fire({
      title: 'Upgrade User?',
      text: `Are you sure you want to upgrade ${user.firstName} ${user.lastName} to admin?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, upgrade!'
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.post(
          `${config.apiBaseUrl}/${config.endpoints.upgradeUser}${loggedInUser.id}`,
          { userId: user.id },
          {
            headers: {
              'Content-Type': 'application/json',
            
            }
          }
        );
 

        if (response.status === 200) {
          // Update local state
          setUsers(users.map(u => 
            u.id === user.id ? { ...u, role: 'admin' } : u
          ));
          
          Swal.fire({
            icon: 'success',
            title: 'User Upgraded',
            text: 'User has been upgraded to admin successfully'
          });
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Upgrade Failed',
          text: error.response?.data?.message || 'Failed to upgrade user'
        });
      }
    }
  };

  const handleDowngradeUser = async (user) => {
    // Check if logged in user is super-admin
    const encryptedUser = localStorage.getItem('user');
    const loggedInUser = decryptData(encryptedUser);

    if (loggedInUser.role !== "super-admin") {
      Swal.fire({
        icon: 'error',
        title: 'Access Denied',
        text: 'Only super admins can downgrade users',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    if (user.role === "super-admin") {
      Swal.fire({
        icon: 'error',
        title: 'Cannot Downgrade',
        text: 'Super admin users cannot be downgraded',
        confirmButtonColor: '#3085d6'
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Downgrade User?',
      text: `Are you sure you want to downgrade ${user.firstName} ${user.lastName} to regular user?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, downgrade!'
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.post(
          `${config.apiBaseUrl}/${config.endpoints.downgradeUser}${loggedInUser.id}`,
          { userId: user.id },
          {
            headers: {
              'Content-Type': 'application/json',
              
            }
          }
        );

        if (response.status === 200) {
          // Update local state
          setUsers(users.map(u => 
            u.id === user.id ? { ...u, role: 'user' } : u
          ));
          
          Swal.fire({
            icon: 'success',
            title: 'User Downgraded',
            text: 'User has been downgraded to regular user successfully'
          });
        }
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Downgrade Failed',
          text: error.response?.data?.message || 'Failed to downgrade user'
        });
      }
    }
  };



  // Add this search filter function
  const filteredUsers = users.filter((user) => {
    const searchStr = searchTerm.toLowerCase();
    return (
      user.firstName?.toLowerCase().includes(searchStr) ||
      user.lastName?.toLowerCase().includes(searchStr) ||
      user.email?.toLowerCase().includes(searchStr) ||
      user.phone?.toLowerCase().includes(searchStr)
    );
  });

  // Add pagination logic
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Update your return JSX
  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <Card>
        <CardHeader variant="gradient" color="gray" className="mb-8 p-6">
          <Typography variant="h6" color="white">
            Users Registered
          </Typography>
        </CardHeader>
        <CardBody className="overflow-x-scroll px-0 pt-0 pb-2">
          {/* Add search input */}
          <div className="px-4 py-3">
            <Input
              type="text"
              label="Search by name, email or phone"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-full"
            />
          </div>

          {isLoading && (
            <div className="flex justify-center p-4">
              <Typography>Loading...</Typography>
            </div>
          )}
          {error && (
            <div className="flex justify-center p-4">
              <Typography color="red">{error}</Typography>
            </div>
          )}
          {!isLoading && !error && (
            <>
              <table className="w-full min-w-[640px] table-auto">
                <thead>
                  <tr>
                    {[
                      "name",
                      "date created",
                      "available balance",
                      "role",
                      "phone number",
                      "actions",
                    ].map((el) => (
                      <th
                        key={el}
                        className="border-b border-blue-gray-50 py-3 px-5 text-left"
                      >
                        <Typography
                          variant="small"
                          className="text-[11px] font-bold uppercase text-blue-gray-400"
                        >
                          {el}
                        </Typography>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user, index) => {
                    const className = `py-3 px-5 ${
                      index === users.length - 1
                        ? ""
                        : "border-b border-blue-gray-50"
                    }`;

                    return (
                      <tr key={user.id}>
                        <td className={className}>
                          <div>
                            <Typography
                              variant="small"
                              color="blue-gray"
                              className="font-semibold"
                            >
                              {`${user.firstName} ${user.lastName}`}
                            </Typography>
                            <Typography className="text-xs font-normal text-blue-gray-500">
                              {user.email}
                            </Typography>
                          </div>
                        </td>
                        <td className={className}>
                          <Typography className="text-xs font-semibold text-blue-gray-600">
                            {formatDate(user.createdAt)}
                          </Typography>
                        </td>
                        <td className={className}>
                          <Typography className="text-xs font-semibold bg-green-100 text-center  w-20 p-1 rounded text-green-900">
                            ₦{user.balance}
                          </Typography>
                        </td>
                        <td className={className}>
                          <Typography className="text-xs font-semibold text-blue-gray-600">
                            {user.role}
                          </Typography>
                        </td>
                        
                        <td className={className}>
                          <Typography className="text-xs font-semibold text-blue-gray-600">
                            {user.phone}
                          </Typography>
                        </td>
                        <td className={className}>
                          <Menu>
                            <MenuHandler>
                              <IconButton variant="text" color="blue-gray">
                                 <EllipsisVerticalIcon
                            strokeWidth={2}
                            className="h-5 w-5 text-inherit"
                          />
                              </IconButton>
                            </MenuHandler>
                            <MenuList>
                              <MenuItem 
    className="bg-green-100 mb-2 text-green-800" 
    onClick={() => showFundModal(user)}
  >
    Fund User
  </MenuItem>
  <MenuItem 
    className="bg-blue-100 mb-2 text-blue-800" 
    onClick={() => showDebitModal(user)}
  >
    Debit User
  </MenuItem>
  <MenuItem 
    className="bg-yellow-100 text-yellow-900 mb-2" 
    onClick={() => handleUpdateUser(user)}
  >
    Update
  </MenuItem>
  <MenuItem 
    className="bg-red-100 mb-2 text-red-800" 
    onClick={() => handleDeleteUser(user.id)}
  >
    Delete
  </MenuItem>
  <div
  content={user.role === "super-admin" ? "Super admin users cannot be modified" : ""}
  className=" text-white  rounded"
>
  <div>
    <MenuItem 
      className={`bg-purple-100 mb-2 text-purple-800 ${
        user.role === "super-admin" ? "opacity-50 cursor-not-allowed" : ""
      }`}
      onClick={() => user.role !== "super-admin" && handleUpgradeUser(user)}
    >
      Upgrade to Admin
    </MenuItem>
  </div>
        </div>

        <div
          content={user.role === "super-admin" ? "Super admin users cannot be modified" : ""}
          className=" text-white rounded"
        >
          <div>
            <MenuItem 
              className={`bg-orange-100 mb-2 text-orange-800 ${
                user.role === "super-admin" ? "opacity-50 cursor-not-allowed" : ""
              }`}
              onClick={() => user.role !== "super-admin" && handleDowngradeUser(user)}
            >
              Downgrade to User
            </MenuItem>
          </div>
        </div>
                            </MenuList>
                          </Menu>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Add pagination */}
              <div className="flex items-center justify-between border-t border-blue-gray-50 p-4">
                <Typography variant="small" color="blue-gray" className="font-normal">
                  Showing {Math.min(ITEMS_PER_PAGE * (currentPage - 1) + 1, filteredUsers.length)} to{" "}
                  {Math.min(ITEMS_PER_PAGE * currentPage, filteredUsers.length)} of{" "}
                  {filteredUsers.length} results
                </Typography>
                <div className="flex gap-2">
                  <Button
                    variant="outlined"
                    color="blue-gray"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="flex items-center gap-2 px-4 py-2"
                  >
                    Previous
                  </Button>
                  
                  <div className="flex items-center gap-2">
                    {[...Array(totalPages)].map((_, i) => (
                      <Button
                        key={i + 1}
                        variant={currentPage === i + 1 ? "filled" : "outlined"}
                        color="blue-gray"
                        size="sm"
                        onClick={() => setCurrentPage(i + 1)}
                        className="min-w-[40px] px-4 py-2"
                      >
                        {i + 1}
                      </Button>
                    ))}
                  </div>
                  
                  <Button
                    variant="outlined"
                    color="blue-gray"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-2 px-4 py-2"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardBody>
      </Card>

      {/* Update User Modal */}
      <Modal
        title="Update User Details"
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingUser(null);
        }}
        footer={null}
      >
        <Form
          key={editingUser?.id} // Add this key prop
          layout="vertical"
          onFinish={handleModalOk}
          initialValues={{
            firstName: editingUser?.firstName || '',
            lastName: editingUser?.lastName || '',
            email: editingUser?.email || '',
            phone: editingUser?.phone || '',
          }}
        >
          <Form.Item
            name="firstName"
            label="First Name"
            rules={[{ required: true, message: 'First name is required' }]}
          >
            <Input defaultValue={editingUser?.firstName} />
          </Form.Item>
          <Form.Item
            name="lastName"
            label="Last Name"
            rules={[{ required: true, message: 'Last name is required' }]}
          >
            <Input defaultValue={editingUser?.lastName} />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: 'Email is required' }]}
          >
            <Input defaultValue={editingUser?.email} />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Phone"
            rules={[{ required: true, message: 'Phone number is required' }]}
          >
            <Input defaultValue={editingUser?.phone} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" className="w-full">
              Update User
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Fund User Modal */}
<Modal
  title={`Fund User - ${selectedUser?.firstName} ${selectedUser?.lastName}`}
  open={isFundModalVisible}
  onOk={() => form.submit()}
  onCancel={() => {
    setIsFundModalVisible(false);
    form.resetFields();
  }}
  okText="Fund"
  cancelText="Cancel"
>
  <Form
    form={form}
    onFinish={handleFundUser}
    layout="vertical"
  >
    <Form.Item
      name="phone"
      label="User Phone Number"
      rules={[

        { required: true, message: 'Phone number is required' },
        { 
          pattern: /^[0-9]+$/, 
          message: 'Please enter valid phone number' 
        }
      ]}
    >
      <Input 
        type="number"
        placeholder="Enter phone number"
      />
    </Form.Item>
    <Form.Item
      name="amount"
      label="Transfer Amount"
      rules={[
        { required: true, message: 'Amount is required' },
        { 
          validator: async (_, value) => {
            const numValue = Number(value);
            if (isNaN(numValue)) {
              throw new Error('Please enter a valid number');
            }
            if (numValue <= 0) {
              throw new Error('Amount must be greater than 0');
            }
          }
        }
      ]}
    >
      <Input 
        type="number"
        min="1"
        placeholder="Enter amount"
        prefix="₦"
        onChange={(e) => {
          const value = e.target.value;
          if (value < 0) {
            e.target.value = Math.abs(value);
          }
        }}
      />
    </Form.Item>
  </Form>
</Modal>

      {/* Debit User Modal */}
      <Modal
        title={`Debit User - ${selectedUser?.firstName} ${selectedUser?.lastName}`}
        open={isDebitModalVisible}
        onOk={() => form.submit()}
        onCancel={() => {
          setIsDebitModalVisible(false);
          form.resetFields();
        }}
        okText="Debit"
        cancelText="Cancel"
      >
         <Form
    form={form}
    onFinish={handleDebitUser}
    layout="vertical"
  >
    <Form.Item
      name="phone"
      label="User Phone Number"
      rules={[

        { required: true, message: 'Phone number is required' },
        { 
          pattern: /^[0-9]+$/, 
          message: 'Please enter valid phone number' 
        }
      ]}
    >
      <Input 
        type="number"
        placeholder="Enter phone number"
      />
    </Form.Item>
    <Form.Item
      name="amount"
      label="Transfer Amount"
      rules={[
        { required: true, message: 'Amount is required' },
        { 
          validator: async (_, value) => {
            const numValue = Number(value);
            if (isNaN(numValue)) {
              throw new Error('Please enter a valid number');
            }
            if (numValue <= 0) {
              throw new Error('Amount must be greater than 0');
            }
          }
        }
      ]}
    >
      <Input 
        type="number"
        min="1"
        placeholder="Enter amount"
        prefix="₦"
        onChange={(e) => {
          const value = e.target.value;
          if (value < 0) {
            e.target.value = Math.abs(value);
          }
        }}
      />
    </Form.Item>
  </Form>
      </Modal>
    </div>
  );
}

export default Tables;
