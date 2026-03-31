
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { get, post, AUTH_WHITELIST } from '@/lib/api';
import { toastStyles } from '@/lib/toastStyles';

export interface AdminUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_no: string;
  provider: string;
  role: {
    id: string;
    title: string;
  };
  account_status: {
    id: string;
    title: string;
  };
  approval_status: {
    id: string;
    title: string;
  };
  image: string | null | any;
  reset_token: string | null;
  reset_token_exp: string | null;
  provider_id: string | null;
  fcm_token: string | null;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const checkAuth = async () => {
    try {
      setLoading(true);
      const res = await get('/users/me');
      const data = res.data?.data;
      console.log(data, "sdfsdfsdfsdf")
      setUser(data);
    } catch (error: any) {
      setUser(null);
      // if (error?.response?.status === 401 && pathname?.includes('/admin')) {
      //   router?.push('/admin/login');
      //   setUser(null);
      setLoading(false);
      // }
      // else {
      //   setUser(null);
      //   setLoading(false);
      // }
    } finally {
      setTimeout(() => {
        setLoading(false);
      }, 200);
    }
  };

  const refreshUser = async () => {
    checkAuth();
  };

  useEffect(() => {
    checkAuth();
  }, [pathname]);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const payload = { email, password, auth_type: 'EMAIL' };
      const res = await post('/auth/signin', payload);
      const userRes = await get('/users/me');
      const userData = userRes.data.data;
      if (userData.role.title !== 'admin' && userData.role.title !== 'operator') {
        toast.error('Invalid credentials: Only admin or operator can login here.', toastStyles.error);
        localStorage.removeItem('admin_token');
        setUser(null);
        return;
      }
      setUser(userData);
      console.log('User set in AuthContext:', userData);
      toast.success('Login successful.', toastStyles.success);
      router.push('/admin/dashboard');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message || 'Login failed', toastStyles.error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await post('/auth/logout');
    } catch { }
    localStorage.removeItem('admin_token');
    setUser(null);
    router.push('/admin/login');
    toast.success('Logout successful.', toastStyles.success);
  };

  const forgotPassword = async (email: string) => {
    try {
      setLoading(true);
      await post('/auth/forgot-password', { email, is_mobile: false });
      toast.success('Password reset link sent to your email', toastStyles.success);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message || 'Failed to send reset link', toastStyles.error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    forgotPassword,
    refreshUser,
  };

  return (
    <>
      <AuthContext.Provider value={value}>
        {children}
      </AuthContext.Provider>
    </>
  );
}; 