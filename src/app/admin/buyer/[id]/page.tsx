'use client';

import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useParams } from 'next/navigation';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { UserFormDetailsComponent } from '@/components/adminComponents/UserFormDetailsComponent';

export default function AddEditOperatorPage() {
    const { id } = useParams();
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={["admin", "operator"]}>
                <UserFormDetailsComponent userId={id as string} Role={"buyer"} />
            </RoleGuard>
        </AuthGuard>
    );
}
