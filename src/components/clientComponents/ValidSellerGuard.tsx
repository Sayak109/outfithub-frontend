"use client";

import { ReactNode } from 'react';
import { notFound, usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useClientAuth } from '@/contexts/ClientAuthContext';

interface GuardProps {
    children: ReactNode;
}

export default function ValidSellerGuard({ children }: GuardProps) {
    const { user, loading } = useClientAuth();
    const router = useRouter();
    const notApproved = user?.approval_status?.title !== "approved";
    const notSeller = user?.role.title !== "seller";

    useEffect(() => {
        if (!user) {
            router.push('/');
            return;
        }
        if (notApproved) {
            router.push('/');
            return;
        }

        if (notSeller) {
            notFound();
            return;
        }
    }, [user, notApproved, router]);

    if (loading) return null;
    if (!user) return null;

    return <>{children}</>;
} 