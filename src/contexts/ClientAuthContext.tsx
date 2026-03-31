
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import toast from 'react-hot-toast';
import { get, post, AUTH_WHITELIST, patch } from '@/lib/api';
import { _ERROR, _SUCCESS, toastStyles } from '@/lib/toastStyles';
import { decryptData } from '@/lib/common';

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
    image: string;
    reset_token: string | null;
    reset_token_exp: string | null;
    provider_id: string | null;
    fcm_token: string | null;
    created_at: string;
    updated_at: string;
}

interface AuthContextType {
    user: AdminUser | null;
    sellerProfile: () => Promise<void>;
    sellerDetails: any;
    loading: boolean;
    clientLogin: (email: string, password: string) => Promise<void>;
    clientRegister: (email: string, password: string, otp: number, auth_type: string, first_name?: string, last_name?: string) => Promise<void>;
    clientLogout: () => void;
    forgotPassword: (email: string) => Promise<void>;
    refreshUser: () => Promise<void>;
    clientGoogleLogin: (email: string, provider_id: string, displayName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useClientAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useClientAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const ClientAuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<AdminUser | null>(null);
    const [sellerDetails, setSellerDetails] = useState<any>(null);

    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    const checkAuth = async () => {
        try {
            setLoading(true);
            const res = await get('/users/me');
            const data = res.data?.data;
            setUser(data);
            // if (user?.approval_status?.title === "pending") {
            //     router?.push('/approval');
            //     return;
            // }
        } catch (error: any) {
            setUser(null);
            // if (error?.response?.status === 401 && pathname?.includes('/admin')) {
            //   router?.push('/admin/login');
            //   setUser(null);
            //   setLoading(false);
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

    const sellerProfile = async () => {
        try {
            if (user?.role?.title === "seller") {
                const res = await get(`/seller/profile`);
                if (res?.data?.success) {
                    setSellerDetails(decryptData(res?.data?.data));
                }
            }
        } catch (error) {
            console.error("Failed to fetch seller profile:", error);
        }
    }

    const refreshUser = async () => {
        checkAuth();
    };

    useEffect(() => {
        checkAuth();
        sellerProfile();
    }, [pathname]);

    const clientLogin = async (email: string, password: string) => {

        try {
            setLoading(true);
            const payload = { email, password, auth_type: 'EMAIL' };
            const res = await post('/auth/signin', payload);
            const userRes = await get('/users/me');
            const userData = userRes.data.data;
            setUser(userData);
            _SUCCESS('Login successful.');
            // if (userData?.approval_status?.title === "pending") {
            //     router?.push('/approval');
            // } else {
            //     router.push('/');
            // }
            router.push('/');

        } catch (error: any) {
            _ERROR(error?.response?.data?.message || error.message || 'Login failed');
            throw error;
        } finally {
            setLoading(false);
        }
    };
    const clientGoogleLogin = async (email: string, provider_id: string, displayName: string) => {
        try {
            // /users/profile ==> pathch payload:{first_name,last_name}
            const first_name = displayName?.split(' ')?.[0] || '';
            const last_name = displayName?.split(' ')?.[displayName?.split(' ')?.length - 1] || '';
            const formData = new FormData();
            formData.append('first_name', first_name);
            formData.append('last_name', last_name);

            setLoading(true);
            const payload = { email, provider_id, auth_type: 'GOOGLE', password: "" };
            const res = await post('/auth/signin', payload);
            const profileUpdateRes = await patch('/users/profile', formData);
            if (profileUpdateRes?.data?.success) {
                const userRes = await get('/users/me');
                const userData = userRes.data.data;
                setUser(userData);
                _SUCCESS('Login successful.');
            }
            router.push('/');
        } catch (error: any) {
            _ERROR(error?.response?.data?.message || error.message || 'Login failed');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const clientRegister = async (email: string, password: string, otp: number, auth_type: string, first_name?: string, last_name?: string,) => {
        try {
            setLoading(true);
            const payload = { first_name, last_name, email, password, otp, auth_type, role_id: 4, };
            const res = await post('/auth/signup', payload);
            const userRes = await get('/users/me');
            const userData = userRes.data.data;
            setUser(userData);
            _SUCCESS('Registration successful.');
            router.push('/');
        } catch (error: any) {
            _ERROR(error?.response?.data?.message || error.message || 'Registration failed');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const clientLogout = async () => {
        // alert("sdfsdfsd")
        try {
            const res = await post('/auth/logout');
            if (res?.data?.success) {
                _SUCCESS("Logout successful.");
                setUser(null);
                router.push('/');
            }
        } catch (error) {
            if (error) {
                _ERROR("You are logged out. Please login again.");
                setUser(null);
                router.push('/');
            }
        }

    };

    const forgotPassword = async (email: string) => {
        try {
            setLoading(true);
            await post('/auth/forgot-password', { email, is_mobile: false });
            _SUCCESS('Password reset link sent to your email');
        } catch (error: any) {
            _ERROR(error?.response?.data?.message || error.message || 'Failed to send reset link');
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const value: AuthContextType = {
        user,
        loading,
        sellerProfile,
        sellerDetails,
        clientLogin,
        clientRegister,
        clientLogout,
        forgotPassword,
        refreshUser,
        clientGoogleLogin
    };

    return (
        <>
            <AuthContext.Provider value={value}>
                {children}
            </AuthContext.Provider>
        </>
    );
}; 