import axios from 'axios';

const getBaseURL = () => {
  let url = import.meta.env.VITE_API_BASE_URL || '/api/v1';
  url = url.trim().replace(/\/$/, ''); // Remove trailing slash
  // If the user entered just https://domain.onrender.com, ensure /api/v1 is appended
  if (!url.endsWith('/api/v1') && !url.endsWith('/api')) {
    url = `${url}/api/v1`;
  } else if (url.endsWith('/api')) {
    url = `${url}/v1`;
  }
  return url;
};

// Create a centralized Axios instance configured for HTTP-only cookie auth
const api = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for unified error extraction
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'Something went wrong',
      status: error.response?.status,
      data: error.response?.data,
    };
    return Promise.reject(customError);
  }
);

// Health check utility to verify backend communication
export const checkApiHealth = async () => {
  try {
    const response = await api.get('/health');
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export default api;
