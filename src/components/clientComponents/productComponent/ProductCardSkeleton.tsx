import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
    return (
        <div className=" rounded-xl shadow-sm overflow-hidden animate-pulse">
            <div className="aspect-square "></div>
            <div className="p-6">
                <div className="h-6  rounded mb-2"></div>
                <div className="h-4  rounded mb-3 w-3/4"></div>
                <div className="flex items-center justify-between">
                    <div className="h-8  rounded w-20"></div>
                    <div className="h-10  rounded w-24"></div>
                </div>
            </div>
        </div>
    );
};