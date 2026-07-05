import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from 'axios' // ✅ 1. Axios import kiya

// ==========================================
// 🚀 GLOBAL AXIOS INTERCEPTOR (The Magic Fix)
// ==========================================

// 1. Har API request mein automatically Token bhejne ke liye
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // ✅ Auto-attach token
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 2. Agar token expire ho jaye (401 error), toh auto-logout karne ke liye
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      alert("Session expired or Unauthorized! Please login again.");
      
      // Token aur login status delete kar do
      localStorage.removeItem("token");
      localStorage.removeItem("isLoggedIn");
      
      // User ko wapas login page par bhej do
      window.location.href = "/login"; 
    }
    return Promise.reject(error);
  }
);

// ==========================================

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)