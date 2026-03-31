'use client';


import CategoriesContent from '@/components/adminComponents/CAtegoryComponent';
import { useParams } from 'next/navigation';

export default function CategorySubPage() {
    const params = useParams();
    const { id } = params;
    return <CategoriesContent categoryId={id as string} />;
} 