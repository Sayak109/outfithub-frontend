"use client";

import React, { useEffect, useRef } from 'react';
import { AlertCircle, Package } from 'lucide-react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { ProductCardSkeleton } from './ProductCardSkeleton';
import { LoadMoreTrigger } from './LoadMoreTrigger';
import ProductCard from './ProductCard';

export const ProductListing: React.FC = () => {
    const { products, loading, error, hasMore, loadMore, retry } = useInfiniteScroll();


    // Initial loading state
    if (products.length === 0 && loading) {
        return (
            <div className="min-h-screen ">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="text-center mb-12">
                        <div className="h-10 rounded mx-auto mb-4 w-64 animate-pulse"></div>
                        <div className="h-6  rounded mx-auto w-96 animate-pulse"></div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <ProductCardSkeleton key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Error state for initial load
    if (products.length === 0 && error) {
        return (
            <div className="min-h-screen  flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={retry}
                        className="bg-red-600  px-6 py-3 rounded-lg hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <section className='productCatalogue_sec'>

                <div className="sectiontop_wrap">
                    <h2 className='heading'><Package /> Products</h2>
                    {/* <p className='desc'>Discover our curated collection of premium beauty and wellness products</p> */}
                    <button className=''></button>
                </div>

                <div className="Cataloguecard_wrap">
                    {products.map((product: any, index: any) => (
                        <ProductCard key={product.id} product={product} index={index} />
                    ))}
                </div>

                {/* {loading && hasMore && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 !mb-8">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <ProductCardSkeleton key={`skeleton-${index}`} />
                        ))}
                    </div>
                )} */}


                {/* Load more trigger */}
                <LoadMoreTrigger
                    onLoadMore={loadMore}
                    loading={loading}
                    hasMore={hasMore}
                    error={error}
                    onRetry={retry}
                />
            </section>
        </>
    );
};