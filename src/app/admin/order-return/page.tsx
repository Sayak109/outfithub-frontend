'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';

export default function OrderReturnPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <OrderReturnPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}



const OrderReturnPageContent = () => {
    return (
        <>
            <AdminLayout>
                <div className="cardbox ">
                    <h2 className='heading'>Order Return</h2>
                </div>
                <p className="text-gray-600">Order Return management page coming soon...</p>
            </AdminLayout>
        </>
    )
}
