'use client';


import MenuContent from '@/components/adminComponents/MenuComponent';
import { useParams } from 'next/navigation';

export default function CategorySubPage() {
    const params = useParams();
    const { id } = params;
    return <MenuContent menuType_id={id as string} />;
} 