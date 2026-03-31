'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';
import { useClientAuth } from '@/contexts/ClientAuthContext';

interface LayoutProps {
    children: React.ReactNode;
}

export default function ClientLayout({ children }: LayoutProps) {

    const { user, loading } = useClientAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/sign-in');
        }
    }, [user, loading, router]);

    if (!user) {
        return null;
    }

    // if (loading) {
    //     return (
    //         <CommonLoader />
    //     );
    // }

    return (
        <>
            {children}
        </>
    );
} 