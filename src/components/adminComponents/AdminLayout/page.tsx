'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AdminAuthContext';
import { useRouter } from 'next/navigation';
import AdminSidebar from '@/components/adminComponents/dashboardComponent/AdminSidebar';
import AdminHeader from '../dashboardComponent/AdminHeader';
import AdminFooter from '../dashboardComponent/AdminFooter';
import Loader from '../Loader';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';

interface AdminLayoutProps {
    children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {

    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            router.push('/admin/login');
        }
    }, [user, router]);

    if (!user) {
        return null;
    }

    if (loading) {
        return (
            <CommonLoader />
        );
    }

    return (
        <>
            {children}
        </>
    );
} 