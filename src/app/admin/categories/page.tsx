'use client';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import CategoriesContent from '@/components/adminComponents/CAtegoryComponent';




export default function Categories() {
    return (
        <AuthGuard>
            <CategoriesContent />
        </AuthGuard>
    );
}


