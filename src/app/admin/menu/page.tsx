'use client';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import MenuContent from '@/components/adminComponents/MenuComponent';
import RoleGuard from '@/components/adminComponents/RoleGuard';




export default function Categories() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <MenuContent />
            </RoleGuard>
        </AuthGuard>
    );
}
