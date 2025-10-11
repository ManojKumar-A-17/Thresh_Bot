// API configuration

// Base URL for API requests
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Default request timeout in milliseconds
export const API_TIMEOUT = 10000;

// Request headers
export const getDefaultHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};
