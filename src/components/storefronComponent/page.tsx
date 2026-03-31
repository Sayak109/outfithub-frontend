'use client'; // Mark as a client component
import React from 'react'
import { useParams } from 'next/navigation';
import HomePageClient from '@/components/HomePage/HomePageClient';
import { useRouter } from 'next/router';

export const PageSlug = () => {
    const params: any = useParams();
    const { slug: myslug } = params;
    console.log(params, "sfsfsdfsfsdfsdf")
    if (myslug === 'admin') {
        return;
    }
    return (
        <div>
            <HomePageClient slug={myslug && myslug} />
        </div>
    )
}

