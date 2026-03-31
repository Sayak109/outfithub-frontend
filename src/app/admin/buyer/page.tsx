
'use client';

import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { UserListComponent } from '@/components/adminComponents/UserListComponent';

export default function SellerPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={["admin", "operator"]}>
                <UserListComponent roleId="4" />
            </RoleGuard>
        </AuthGuard>
    );
}

