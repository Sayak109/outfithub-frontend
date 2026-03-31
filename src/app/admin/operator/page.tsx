'use client';

import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { UserListComponent } from '@/components/adminComponents/UserListComponent';

export default function OperatorPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin']}>
                <UserListComponent roleId="2" />
            </RoleGuard>
        </AuthGuard>
    );
}

