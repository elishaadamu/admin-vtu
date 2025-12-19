import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CryptoJS from 'crypto-js';
import { config } from "@/configs";
import { 
  Tabs, Form, Input, Button, message, Typography, 
  Select, Table, Space, Modal, InputNumber, DatePicker, Dropdown
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, EllipsisOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

export function DataPricing() {
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;
  
  // Tab state management
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('dataPlanTab') || '1';
  });
  
  // Data states
  const [networks, setNetworks] = useState([]);
  const [dataPlans, setDataPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  
  // Network options
  const networkOptions = [
    { value: 'MTN', label: 'MTN' },
    { value: 'AIRTEL', label: 'AIRTEL' },
    { value: 'GLO', label: 'GLO' },
    { value: '9MOBILE', label: '9MOBILE' }
  ];
  
  // Validity period options
  const validityOptions = [
      { value: '1', label: '1 Day' },
      { value: '2', label: '2 Days' },
      { value: '3', label: '3 Days' },
    { value: '7', label: '7 Days' },
    { value: '14', label: '14 Days' },
    { value: '30', label: '30 Days' },
    { value: '90', label: '90 Days' },
    { value: '180', label: '180 Days' },
    { value: '365', label: '365 Days' }
  ];

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null; 
    }
  }

  useEffect(() => {
    localStorage.setItem('dataPlanTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    fetchDataPlans();
    fetchNetworks();
  }, []);

  const fetchNetworks = async () => {
    // In a real app, this would be an API call
    setNetworks(networkOptions);
  };

  const fetchDataPlans = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${config.apiBaseUrl}/${config.endpoints.dataPlansGetAll}`,
        { 
          withCredentials: true,
        }
      );
      console.log('Data Plans Response:', response);
      
      if (response.data && response.data.success) {
        setDataPlans(response.data.plans || []);
      } else {
        message.error(response.data?.message || 'Failed to fetch data plans');
      }
    } catch (error) {
      console.error('Error fetching data plans:', error);
      message.error(error.response?.data?.message || 'Failed to fetch data plans');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (values) => {
    setCreateLoading(true);
    
    const payload = {
      network: values.network,
      planId: values.planId,
      planName: values.planName,
      validity: values.validity,
      price: Number(values.price)
    };
    try {
      const response = await axios.post(
        `${config.apiBaseUrl}/${config.endpoints.dataPlansCreate}`,
        payload,
        { 
          withCredentials: true,
         
        }
      );
      
      if (response.data && response.data.success) {
        message.success('Data plan created successfully');
        form.resetFields();
        fetchDataPlans();
      } else {
        message.error(response.data?.message || 'Failed to create data plan');
      }
    } catch (error) {
      console.error('Error creating data plan:', error);
      message.error(error.response?.data?.message || 'Failed to create data plan');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEditPlan = async (values) => {
    if (!selectedPlan) return;
    
    setEditLoading(true);
    
    const payload = {
      network: values.network,
      planId: values.planId,
      planName: values.planName,
      validity: values.validity,
      price: Number(values.price),
      isActive: values.isActive !== undefined ? values.isActive : selectedPlan.isActive
    };
    
    try {
      const response = await axios.put(
        `${config.apiBaseUrl}/${config.endpoints.dataPlansUpdate}${selectedPlan._id}`,
        payload,
        { 
          withCredentials: true,
          headers: { 
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data && response.data.success) {
        message.success('Data plan updated successfully');
        setEditModalVisible(false);
        editForm.resetFields();
        setSelectedPlan(null);
        fetchDataPlans();
      } else {
        message.error(response.data?.message || 'Failed to update data plan');
      }
    } catch (error) {
      console.error('Error updating data plan:', error);
      message.error(error.response?.data?.message || 'Failed to update data plan');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeletePlan = async (planId) => {
    Modal.confirm({
      title: 'Delete Data Plan',
      content: 'Are you sure you want to delete this data plan? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        setDeleteLoading(true);
        try {
          const response = await axios.delete(
            `${config.apiBaseUrl}/${config.endpoints.dataPlansDelete}${planId}`,
            { 
              withCredentials: true,
              headers: { 
                'Content-Type': 'application/json'
              }
            }
          );
          
          if (response.data && response.data.success) {
            message.success('Data plan deleted successfully');
            fetchDataPlans();
          } else {
            message.error(response.data?.message || 'Failed to delete data plan');
          }
        } catch (error) {
          console.error('Error deleting data plan:', error);
          message.error(error.response?.data?.message || 'Failed to delete data plan');
        } finally {
          setDeleteLoading(false);
        }
      }
    });
  };

  const handleToggleStatus = async (planId, currentStatus) => {
    setToggleLoading(true);
    try {
      const response = await axios.patch(
        `${config.apiBaseUrl}/${config.endpoints.dataPlansToggleStatus}${planId}/toggle-status`,
        {},
        { 
          withCredentials: true,
          headers: { 
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data && response.data.success) {
        message.success(`Plan ${currentStatus ? 'deactivated' : 'activated'} successfully`);
        fetchDataPlans();
      } else {
        message.error(response.data?.message || 'Failed to toggle plan status');
      }
    } catch (error) {
      console.error('Error toggling plan status:', error);
      message.error(error.response?.data?.message || 'Failed to toggle plan status');
    } finally {
      setToggleLoading(false);
    }
  };

  const handleEditClick = (plan) => {
    setSelectedPlan(plan);
    editForm.setFieldsValue({
      network: plan.network,
      planId: plan.planId,
      planName: plan.planName,
      validity: plan.validity,
      price: plan.price,
      description: plan.description,
      dataAmount: plan.dataAmount
    });
    setEditModalVisible(true);
  };

  const columns = [
    {
      title: 'Network',
      dataIndex: 'network',
      key: 'network',
      render: (network) => network
    },
    {
      title: 'Plan ID',
      dataIndex: 'planId',
      key: 'planId',
    },
    {
      title: 'Plan Name',
      dataIndex: 'planName',
      key: 'planName',
    },
    {
      title: 'Validity',
      dataIndex: 'validity',
      key: 'validity',
      render: (validity) => `${validity} Days`
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `₦${price.toLocaleString()}`
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive) => (
        <span style={{ color: isActive ? 'green' : 'red' }}>
          {isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const items = [
          {
            key: 'toggle',
            label: record.isActive ? 'Deactivate' : 'Activate',
            onClick: () => handleToggleStatus(record._id, record.isActive),
          },
          {
            key: 'edit',
            label: 'Edit',
            icon: <EditOutlined />,
            onClick: () => handleEditClick(record),
          },
          {
            type: 'divider',
          },
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => handleDeletePlan(record._id),
          },
        ];

        return (
          <Dropdown
            menu={{ items }}
            trigger={['click']}
          >
            <Button
              type="text"
              icon={<EllipsisOutlined />}
              size="small"
            />
          </Dropdown>
        );
      },
    },
  ];

  const items = [
    {
      key: '1',
      label: 'Create Data Plan',
      children: (
        <div className="p-6">
          <Title level={3} className="mb-6">Create New Data Plan</Title>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleCreatePlan}
            initialValues={{
              validity: '30'
            }}
          >
            <Form.Item
              label="Network"
              name="network"
              rules={[{ required: true, message: 'Please select network!' }]}
              size="large"
            >
              <Select placeholder="Select network" size="large">
                {networkOptions.map(network => (
                  <Option key={network.value} value={network.value}>
                    {network.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            
            <Form.Item
              label="Plan ID"
              name="planId"
              rules={[
                { required: true, message: 'Please input plan ID!' },
                { pattern: /^[A-Za-z0-9_-]+$/, message: 'Plan ID can only contain letters, numbers, hyphens, and underscores' }
              ]}
              size="large"
            >
              <Input placeholder="Enter plan ID (e.g., MTN-1GB-30D)" />
            </Form.Item>
            
            <Form.Item
              label="Plan Name"
              name="planName"
              rules={[{ required: true, message: 'Please input plan name!' }]}
              size="large"
            >
              <Input placeholder="Enter plan name (e.g., MTN 1GB Monthly Plan)" />
            </Form.Item>
            
            <Form.Item
              label="Validity Period"
              name="validity"
              rules={[{ required: true, message: 'Please select validity period!' }]}
              size="large"
            >
              <Select placeholder="Select validity period" size="large">
                {validityOptions.map(option => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
            
            <Form.Item
              label="Plan Price"
              name="price"
              rules={[
                { required: true, message: 'Please input plan price!' },
                { type: 'number', min: 0, message: 'Price must be a positive number!' }
              ]}
              size="large"
            >
              <InputNumber
                style={{ width: '100%' }}
                prefix="₦"
                placeholder="Enter plan price"
                size="large"
              />
            </Form.Item>

            <Form.Item>
              <Button 
                type="primary" 
                htmlType="submit" 
                className="w-full"
                loading={createLoading}
                icon={<PlusOutlined />}
                size="large"
              >
                {createLoading ? 'Creating...' : 'Create Data Plan'}
              </Button>
            </Form.Item>
          </Form>
        </div>
      ),
    },
    {
      key: '2',
      label: 'Manage Data Plans',
      children: (
        <div className="p-6">
          <Title level={3} className="mb-6">Manage Data Plans</Title>
          <div className="mb-4 flex justify-between items-center">
            <div>
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={() => setActiveTab('1')}
              >
                Add New Plan
              </Button>
            </div>
            <Button 
              onClick={fetchDataPlans}
              loading={loading}
            >
              Refresh
            </Button>
          </div>
          
          <Table
            columns={columns}
            dataSource={dataPlans}
            rowKey="_id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `${range[0]}-${range[1]} of ${total} plans`
            }}
            scroll={{ x: 1200 }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key)}
        tabPosition="left"
        items={items}
        className="min-h-[600px]"
      />
      
      {/* Edit Modal */}
      <Modal
        title="Edit Data Plan"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          setSelectedPlan(null);
          editForm.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleEditPlan}
          initialValues={{
            validity: '30'
          }}
        >
          <Form.Item
            label="Network"
            name="network"
            rules={[{ required: true, message: 'Please select network!' }]}
          >
            <Select placeholder="Select network">
              {networkOptions.map(network => (
                <Option key={network.value} value={network.value}>
                  {network.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            label="Plan ID"
            name="planId"
            rules={[
              { required: true, message: 'Please input plan ID!' },
              { pattern: /^[A-Za-z0-9_-]+$/, message: 'Plan ID can only contain letters, numbers, hyphens, and underscores' }
            ]}
          >
            <Input placeholder="Enter plan ID" />
          </Form.Item>
          
          <Form.Item
            label="Plan Name"
            name="planName"
            rules={[{ required: true, message: 'Please input plan name!' }]}
          >
            <Input placeholder="Enter plan name" />
          </Form.Item>
          
          <Form.Item
            label="Validity Period"
            name="validity"
            rules={[{ required: true, message: 'Please select validity period!' }]}
          >
            <Select placeholder="Select validity period">
              {validityOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            label="Plan Price"
            name="price"
            rules={[
              { required: true, message: 'Please input plan price!' },
              { type: 'number', min: 0, message: 'Price must be a positive number!' }
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              prefix="₦"
              placeholder="Enter plan price"
            />
          </Form.Item>
          
          <Form.Item
            label="Active"
            name="isActive"
            valuePropName="checked"
          >
            <input type="checkbox" />
          </Form.Item>

          <Form.Item className="mb-0">
            <Space className="w-full justify-end">
              <Button 
                onClick={() => {
                  setEditModalVisible(false);
                  setSelectedPlan(null);
                  editForm.resetFields();
                }}
              >
                Cancel
              </Button>
              <Button 
                type="primary" 
                htmlType="submit"
                loading={editLoading}
              >
                {editLoading ? 'Updating...' : 'Update Plan'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default DataPricing;