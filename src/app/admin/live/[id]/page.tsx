'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';


export default function LiveDetailsPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <LiveDetailsPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const LiveDetailsPageContent = () => {
    return (
        <>
            <AdminLayout>
                <div className="cardbox ">
                    <h2 className='heading'>Live Details</h2>
                </div>
                <p className="text-gray-600">Live Details management page coming soon...</p>
            </AdminLayout>
        </>
    )
}
