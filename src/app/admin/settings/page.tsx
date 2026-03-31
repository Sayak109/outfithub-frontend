'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import AdminHeader from '@/components/adminComponents/dashboardComponent/AdminHeader';
import AdminFooter from '@/components/adminComponents/dashboardComponent/AdminFooter';

export default function SettingsPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin']}>
                <SettingsPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}



const SettingsPageContent = () => {
    return (
        <>
            <AdminLayout>
                <div className="cardbox ">
                    <h2 className='heading'>Settings</h2>
                </div>
                <p className="text-gray-600">Settings management page coming soon...</p>
            </AdminLayout>
        </>
    )
}
