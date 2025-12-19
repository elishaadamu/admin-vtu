import {
  Card,
  Input,
  Checkbox,
  Button,
  Typography,
  IconButton,
} from "@material-tailwind/react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import CryptoJS from "crypto-js";
import { config } from "../../configs/api";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { sessionManager } from "@/utils/sessionManager";

const SECRET_KEY = import.meta.env.VITE_APP_SECRET_KEY;

function encryptData(data) {
  return CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
}

export function SignIn() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    terms: false
  });
  const [errors, setErrors] = useState({});

  const togglePassword = () => setShowPassword(!showPassword);

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'terms' ? checked : value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }



    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setLoading(true);

      const payload = {
        email: formData.email.trim(),
        password: formData.password.trim()

      };

      try {
        // Log the request details (for debugging)
        console.log('Request URL:', `${config.apiBaseUrl}/${config.endpoints.login}`);
        console.log('Request Payload:', payload);

        const response = await axios.post(
          `${config.apiBaseUrl}/${config.endpoints.login}`,
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            withCredentials: true,
          }
        );

        console.log('Response:', response);

        if (response.data) {
          try {
            // Store encrypted user data
            const userId = encryptData(response.data);
            localStorage.setItem('user', userId);
            localStorage.setItem('showWelcomeModal', 'true');
            
            // Initialize session
            sessionManager.setLoginTime();
            
            toast.success("Login successful! Redirecting...");
            setTimeout(() => {
              navigate('/dashboard/home');
            }, 1500);
          } catch (error) {
            console.error('Session setup error:', error);
            toast.error('Error initializing session. Please try again.');
            return;
          }
        }

      } catch (error) {
        console.error('Login Error:', error);
        console.error('Error Response:', error.response?.data);

        const apiMessage = error.response?.data?.message || 'Login failed. Please try again.';
        setErrors({
          ...errors,
          submit: apiMessage
        });

        toast.error(apiMessage);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <section className="m-8 flex gap-4">
      <ToastContainer />
      <div className="w-full lg:w-3/5 mt-24">
        <div className="text-center">
          <Typography variant="h2" className="font-bold mb-4">Sign In</Typography>
          <Typography variant="paragraph" color="blue-gray" className="text-lg font-normal">
            Enter your email and password to Sign In.
          </Typography>
        </div>
        <form onSubmit={handleSubmit} className="mt-8 mb-2 mx-auto w-80 max-w-screen-lg lg:w-1/2">
          <div className="mb-1 flex flex-col gap-6">
            <Typography variant="small" color="blue-gray" className="-mb-3 font-medium">
              Your email
            </Typography>
            <Input
              type="email"
              name="email"
              placeholder="name@mail.com"
              value={formData.email}
              onChange={handleChange}
              error={Boolean(errors.email)}
              autoComplete="email"  // Add this line
              className="!border-t-blue-gray-200 focus:!border-t-gray-900"
              labelProps={{
                className: "before:content-none after:content-none",
              }}
            />
            {errors.email && (
              <Typography variant="small" color="red" className="-mt-5">
                {errors.email}
              </Typography>
            )}

            <Typography variant="small" color="blue-gray" className="-mb-3 font-medium">
              Password
            </Typography>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="********"
                value={formData.password}
                onChange={handleChange}
                error={Boolean(errors.password)}
                autoComplete="current-password" // Add this line
                className="!border-t-blue-gray-200 focus:!border-t-gray-900"
                labelProps={{
                  className: "before:content-none after:content-none",
                }}
              />
              <IconButton
                variant="text"
                size="sm"
                className="!absolute right-1 top-1"
                onClick={togglePassword}
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </IconButton>
            </div>
            {errors.password && (
              <Typography variant="small" color="red" className="-mt-5">
                {errors.password}
              </Typography>
            )}
          </div>

          {/* <Checkbox
            name="terms"
            label={
              <Typography
                variant="small"
                color="gray"
                className="flex items-center justify-start font-medium"
              >
                I agree the&nbsp;
                <a
                  href="#"
                  className="font-normal text-black transition-colors hover:text-gray-900 underline"
                >
                  Terms and Conditions
                </a>
              </Typography>
            }
            containerProps={{ className: "-ml-2.5" }}
            checked={formData.terms}
            onChange={handleChange}
          />
          {errors.terms && (
            <Typography variant="small" color="red">
              {errors.terms}
            </Typography>
          )} */}

          {errors.submit && (
            <Typography variant="small" color="red" className="mt-2 text-center">
              {errors.submit}
            </Typography>
          )}

          <Button 
            type="submit" 
            className="mt-6" 
            fullWidth
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>

          <div className="flex items-center justify-between gap-2 mt-6">
           
            {/* <Typography variant="small" className="font-medium text-gray-900">
              <a href="#">
                Forgot Password
              </a>
            </Typography> */}
          </div>
          <div className="space-y-4 mt-8">
           
            
          </div>
          {/* <Typography variant="paragraph" className="text-center text-blue-gray-500 font-medium mt-4">
            Not registered?
            <Link to="/auth/sign-up" className="text-gray-900 ml-1">Create account</Link>
          </Typography> */}
        </form>
      </div>
      <div className="w-2/5 h-full hidden lg:block">
        <img
          src="/img/pattern.png"
          className="h-full w-full object-cover rounded-3xl"
        />
      </div>
    </section>
  );
}

export default SignIn;
