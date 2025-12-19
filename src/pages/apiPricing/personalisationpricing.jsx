import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CryptoJS from 'crypto-js';
import { config } from "@/configs";
import { Tabs, Form, Input, Button, message, Typography } from 'antd';
const { Title } = Typography;

export function Personalisation() {
  const [form] = Form.useForm();
  const [updateForm] = Form.useForm();
  const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('PersonalisationPricingTab') || '1';
  });
  const [currentPricing, setCurrentPricing] = useState(null);
  const [createLoading, setCreateLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  function decryptData(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
      return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (error) {
      return null;
    }
  }

  useEffect(() => {
    fetchCurrentPricing();
  }, []);

  useEffect(() => {
    localStorage.setItem('PersonalisationPricingTab', activeTab);
  }, [activeTab]);

  const fetchCurrentPricing = async () => {
    const encryptedUser = localStorage.getItem('user');
    if (encryptedUser) {
      const userData = decryptData(encryptedUser);
      try {
        const response = await axios.get(
          `${config.apiBaseUrl}/${config.endpoints.currentapipricing}`,
          { withCredentials: true }
        ); 
        // Check if response.data is an array
        if (Array.isArray(response.data)) {
          // Find the Personalisation pricing data
          const PersonalisationPricing = response.data.find(item => item.key === "personalisation");
         
          
          if (PersonalisationPricing) {
            setCurrentPricing(PersonalisationPricing);
            updateForm.setFieldsValue({
              agentPrice: PersonalisationPricing.prices.agent,
              apiPrice: PersonalisationPricing.prices.api
            });
          }
        }
      } catch (error) {
        console.error('Error fetching current pricing:', error);
        message.error('Failed to fetch current pricing');
      }
    }
  };

  const handleCreatePricing = async (values) => {
    setCreateLoading(true);
    const encryptedUser = localStorage.getItem('user');
    if (encryptedUser) {
      const userData = decryptData(encryptedUser);
      const payload = {
        service: "Personalisation Verification",
        key: "personalisation",
        prices: {
          agent: Number(values.agentPrice),
          api: Number(values.apiPrice)
        }
      };
      
      try {
        const response = await axios.post(
          `${config.apiBaseUrl}/${config.endpoints.apipricing}${userData.id}`, // Fixed URL construction
          payload, // Send payload directly, not wrapped in another object
          { 
            withCredentials: true,
            headers: { 'Content-Type': 'application/json' }
          }
        );
       
        
        message.success('API Pricing created successfully');
        form.resetFields();
      } catch (error) {
        message.error(`Failed to create API pricing: ${error.response?.data?.message || error.message}`);
        console.error("Error:", error);
      } finally {
        setCreateLoading(false);
      }
    }
  };

  const handleUpdatePricing = async (values) => {
    setUpdateLoading(true);
    const encryptedUser = localStorage.getItem('user');
    if (encryptedUser) {
      const userData = decryptData(encryptedUser);

      
        const payloadupdate = {
            key: "personalisation",
            agent: Number(values.agentPrice),
            api: Number(values.apiPrice)
        };
        console.log("Payload for update:", payloadupdate);
      try {
        const response = await axios.put(
          `${config.apiBaseUrl}/${config.endpoints.apipricingupdate}${userData.id}`,
          payloadupdate,
          { 
            withCredentials: true,
            headers: { 'Content-Type': 'application/json' }
          }
        );
       
        message.success('API Pricing updated successfully');
        fetchCurrentPricing(); // Refresh the pricing data
      } catch (error) {
        message.error(`Failed to update API pricing: ${error.response?.data?.message || error.message}`);
        console.error("Error:", error);
      } finally {
        setUpdateLoading(false);
      }
    }
  };

  const items = [
    {
      key: '1',
      label: 'Create API Pricing',
      children: (
        <div className="p-6">
          <Title level={3} className="mb-6">Create Personalisation Verification Pricing</Title>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleCreatePricing}
          >
            <Form.Item
              label="Service"
              name="service"
              initialValue="Personalisation Verification"
            >
              <Input disabled />
            </Form.Item>
            
            
            <Form.Item
              label="Agent Price"
              name="agentPrice"
              rules={[
                { required: true, message: 'Please input agent price!' },
                { type: 'number', transform: (value) => Number(value), min: 0, message: 'Price must be a positive number!' }
              ]}
            >
              <Input type="number" prefix="₦" placeholder="Enter agent price" />
            </Form.Item>
            
            <Form.Item
              label="API Price"
              name="apiPrice"
              rules={[
                { required: true, message: 'Please input API price!' },
                { type: 'number', transform: (value) => Number(value), min: 0, message: 'Price must be a positive number!' }
              ]}
            >
              <Input type="number" prefix="₦" placeholder="Enter API price" />
            </Form.Item>

            <Form.Item>
                      <Button 
    type="primary" 
    htmlType="submit" 
    className="w-full api-submit-button"
    loading={createLoading}
  >
    {createLoading ? 'Creating...' : 'Create Pricing'}
  </Button>
            </Form.Item>
          </Form>
        </div>
      ),
    },
    {
      key: '2',
      label: 'Update Prices',
      children: (
        <div className="p-6">
          <Title level={3} className="mb-6">Update Personalisation Verification Pricing</Title>
          {currentPricing ? (
            <Form
              form={updateForm}
              layout="vertical"
              onFinish={handleUpdatePricing}
            >
              <Form.Item
                label="Service"
                name="service"
                initialValue="Personalisation Verification"
              >
                <Input disabled />
              </Form.Item>
              
              <Form.Item
                label="Agent Price"
                name="agentPrice"
                rules={[
                  { required: true, message: 'Please input agent price!' },
                  { type: 'number', transform: (value) => Number(value), min: 0, message: 'Price must be a positive number!' }
                ]}
              >
                <Input type="number" prefix="₦" placeholder="Enter agent price" />
              </Form.Item>
              
              <Form.Item
                label="API Price"
                name="apiPrice"
                rules={[
                  { required: true, message: 'Please input API price!' },
                  { type: 'number', transform: (value) => Number(value), min: 0, message: 'Price must be a positive number!' }
                ]}
              >
                <Input type="number" prefix="₦" placeholder="Enter API price" />
              </Form.Item>

              <Form.Item>
                <Button 
    type="primary" 
    htmlType="submit" 
    className="w-full api-submit-button"
    loading={updateLoading}
  >
    {updateLoading ? 'Updating...' : 'Update Pricing'}
  </Button>
              </Form.Item>
            </Form>
          ) : (
            <div>Loading current pricing...</div>
          )}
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
    </div>
  );
}

export default Personalisation;
