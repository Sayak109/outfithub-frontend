"use client";

import React from 'react';
import { AlertCircle, Package, Video } from 'lucide-react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { ProductCardSkeleton } from '../productComponent/ProductCardSkeleton';
import { LoadMoreTrigger } from '../productComponent/LoadMoreTrigger';
import { ReelsCard } from '../reelsComponent/ReelsCard';
import NoReels from "../../../assets/images/no_reels.png"
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export const ReelsListingPage: React.FC = () => {
    const { reels, setReels, loading, error, hasMore, loadMore, retry } = useInfiniteScroll();
    const router = useRouter();


    if (reels.length === 0 && loading) {
        return (
            <div className="min-h-screen ">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="text-center mb-12">
                        <div className="h-10  rounded mx-auto mb-4 w-64 animate-pulse"></div>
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
    if (reels.length === 0 && error) {
        return (
            <div className="min-h-screen  flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h2>
                    <p className=" !mb-6">{error}</p>
                    <button
                        onClick={retry}
                        className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen !mt-4 cardbox">
            <div className="sm:px-0!">
                <div className="text-center mb-12 !px-2">
                    <div className=" flex items-center justify-between gap-2">
                        {/* <Video className="h-4 w-4 mr-3" /> */}
                        <h1 className="heading"><Video />Reels</h1>
                        <button className="common_btn2" onClick={() => router.push("/seller/reels/new")}>
                            <i className="fa-solid fa-plus"></i> Add Reel
                        </button>
                    </div>
                </div>

                {
                    reels?.length > 0 ?
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 !my-8 gap-3">
                            {
                                reels.map((reel: any, index: any) => (
                                    // <ReelsCard key={reel.id} reels={reel} index={index} />
                                    <ReelsCard
                                        key={reel.id}
                                        reels={reel}
                                        index={index}
                                        onReelDeleted={(id) => {
                                            setReels((prev: any) => prev.filter((r: any) => r.id !== id));
                                        }}
                                    />
                                ))
                            }
                        </div>
                        :
                        <div className=' max-w-[300px] flex flex-col items-centert justify-center !mx-auto'>
                            <Image src={NoReels} alt='no address' className='w-full h-full' />
                            <p className='!mx-auto !font-bold text-[25px]'>No reels found</p>
                        </div>
                }

                {loading && hasMore && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <ProductCardSkeleton key={`skeleton-${index}`} />
                        ))}
                    </div>
                )}
                <LoadMoreTrigger
                    onLoadMore={loadMore}
                    loading={loading}
                    hasMore={hasMore}
                    error={error}
                    onRetry={retry}
                />
            </div>
        </div>
    );
};