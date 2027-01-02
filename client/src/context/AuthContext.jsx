import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [artisan, setArtisan] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on page refresh if token exists
  useEffect(() => {
    const loadMe = async () => {
      const token = localStorage.getItem('mycraft_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/me');
        setUser(data.user);
        setArtisan(data.artisan || null);
      } catch {
        localStorage.removeItem('mycraft_token');
        setUser(null);
        setArtisan(null);
      } finally {
        setLoading(false);
      }
    };
    loadMe();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('mycraft_token', data.token);
    setUser(data.user);
    setArtisan(data.artisan || null);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('mycraft_token', data.token);
    setUser(data.user);
    setArtisan(data.artisan || null);
    return data;
  };

  const sendArtisanOtp = async (countryCode, mobileNumber) => {
    const { data } = await api.post('/auth/artisan/send-otp', {
      countryCode,
      mobileNumber,
    });
    return data;
  };

  const resendArtisanOtp = async (mobileNumber) => {
    const { data } = await api.post('/auth/artisan/resend-otp', {
      mobileNumber,
    });
    return data;
  };

  const verifyArtisanOtp = async (mobileNumber, otp) => {
    const { data } = await api.post('/auth/artisan/verify-otp', {
      mobileNumber,
      otp,
    });
    localStorage.setItem('mycraft_token', data.token);
    setUser(data.user);
    setArtisan(data.artisan || null);
    return data;
  };

  const demoArtisanLogin = async () => {
    const { data } = await api.post('/auth/artisan/demo-login');
    localStorage.setItem('mycraft_token', data.token);
    setUser(data.user);
    setArtisan(data.artisan || null);
    return data;
  };

  const sendCustomerOtp = async (countryCode, mobileNumber) => {
    const { data } = await api.post('/auth/customer/send-otp', {
      countryCode,
      mobileNumber,
    });
    return data;
  };

  const resendCustomerOtp = async (mobileNumber) => {
    const { data } = await api.post('/auth/customer/resend-otp', {
      mobileNumber,
    });
    return data;
  };

  const verifyCustomerOtp = async (mobileNumber, otp) => {
    const { data } = await api.post('/auth/customer/verify-otp', {
      mobileNumber,
      otp,
    });
    localStorage.setItem('mycraft_token', data.token);
    setUser(data.user);
    setArtisan(null);
    return data;
  };

  const demoCustomerLogin = async () => {
    const { data } = await api.post('/auth/customer/demo-login');
    localStorage.setItem('mycraft_token', data.token);
    setUser(data.user);
    setArtisan(null);
    return data;
  };

  const demoAdminLogin = async () => {
    const { data } = await api.post('/auth/admin/demo-login');
    localStorage.setItem('mycraft_token', data.token);
    setUser(data.user);
    setArtisan(null);
    return data;
  };

  const updateSessionProfile = ({ user: nextUser, artisan: nextArtisan }) => {
    if (nextUser) setUser(nextUser);
    if (nextArtisan) setArtisan(nextArtisan);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session even if request fails
    }
    localStorage.removeItem('mycraft_token');
    sessionStorage.removeItem('mycraft_otp_target');
    setUser(null);
    setArtisan(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        artisan,
        loading,
        login,
        register,
        sendArtisanOtp,
        resendArtisanOtp,
        verifyArtisanOtp,
        demoArtisanLogin,
        sendCustomerOtp,
        resendCustomerOtp,
        verifyCustomerOtp,
        demoCustomerLogin,
        demoAdminLogin,
        updateSessionProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
