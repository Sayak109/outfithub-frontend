"use client";
import { useAuth } from '@/contexts/AdminAuthContext';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    console.log(user, loading, "dfsadfeqwe133123")
    const router = useRouter();
    const pathName = usePathname();

    // useEffect(() => {
    //     if (!user) {
    //         router.push('/admin/login');
    //     } else if (!user && pathName?.includes('/admin')) {
    //         router.push('/admin/login');
    //     }
    // }, [user, router]);

    if (loading) return null; // or a spinner
    if (!user) return null;

    return <>{children}</>;
} 