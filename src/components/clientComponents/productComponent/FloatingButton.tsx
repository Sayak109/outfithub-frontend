"use client";

// FloatingButton.js
import React from 'react';// Import the CSS file for styling
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const FloatingButton = ({ path }: any) => {
    const router = useRouter();
    return (
        <button className="common_btn2" onClick={() => router.push(path)} >
            <i className="fa-solid fa-plus"></i> Add Product
        </button>
    );
};

export default FloatingButton;
