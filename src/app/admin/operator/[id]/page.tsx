'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useRouter, useParams } from 'next/navigation';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { useEffect, useState } from 'react';
import { post, get } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { getPasswordChecks } from '@/lib/common';
import { UserFormDetailsComponent } from '@/components/adminComponents/UserFormDetailsComponent';

export default function AddEditOperatorPage() {
    const { id } = useParams();
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin']}>
                <UserFormDetailsComponent userId={id as string} Role={"operator"} />
            </RoleGuard>
        </AuthGuard>
    );
}
