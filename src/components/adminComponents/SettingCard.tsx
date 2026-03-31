import React from 'react';

interface SettingCardProps {
    title: string;
    children: React.ReactNode;
    className?: string;
}

export default function SettingCard({ title, children, className = '' }: SettingCardProps) {
    return (
        <div className={`rounded-lg common_border !p-6 shadow-sm hover:shadow-md transition-shadow duration-200 ${className}`}>
            <h3 className="cardhead !mb-6">{title}</h3>
            {children}
        </div>
    );
}