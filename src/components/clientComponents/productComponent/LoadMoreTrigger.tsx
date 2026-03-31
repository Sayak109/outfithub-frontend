"use client";

import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';

interface LoadMoreTriggerProps {
    onLoadMore: () => void;
    loading: boolean;
    hasMore: boolean;
    error: string | null;
    onRetry: () => void;
}

export const LoadMoreTrigger: React.FC<LoadMoreTriggerProps> = ({
    onLoadMore,
    loading,
    hasMore,
    error,
    onRetry,
}) => {
    const { targetRef, isIntersecting } = useIntersectionObserver({
        threshold: 0.1,
        rootMargin: '200px',
    });

    useEffect(() => {
        if (isIntersecting && hasMore && !loading && !error) {
            onLoadMore();
        }
    }, [isIntersecting, hasMore, loading, error, onLoadMore]);

    // if (!hasMore && !loading && !error) {
    //     return (
    //         <div className="text-center py-8">
    //             <p className="">{` You've reached the end of the list!`}</p>
    //         </div>
    //     );
    // }

    return (
        <div ref={targetRef} className="text-center py-8">
            {loading && (
                <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="h-6 w-6 animate-spin " />
                    <span className="text-gray-600 font-medium">Loading more products...</span>
                </div>
            )}

            {error && (
                <div className="text-center">
                    <p className="text-red-600 mb-4">Failed to load more products</p>
                    <button
                        onClick={onRetry}
                        className="bg-red-600 px-6 py-2 rounded-lg hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
                    >
                        Try Again
                    </button>
                </div>
            )}
        </div>
    );
};