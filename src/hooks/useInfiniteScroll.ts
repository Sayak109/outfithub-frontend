"use client";

import { useState, useEffect, useCallback } from 'react';
import { fetchProducts } from '@/service/productService';
import { fetchReels } from '@/service/reelService';

interface UseInfiniteScrollState {
    products: any;
    reels: any;
    setReels: any,
    loading: boolean;
    error: string | null;
    hasMore: boolean;
    loadMore: () => void;
    retry: () => void;
    loadProducts: any;
    setLoading: any;
    page: any;
}

export const useInfiniteScroll = (): UseInfiniteScrollState => {
    const [products, setProducts] = useState<any[]>([]);
    const [reels, setReels] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [initialLoading, setInitialLoading] = useState(true);

    // console.log(products, "productssdbhfsdjhfghsdfghsfsdhf")

    const loadProducts = useCallback(async (page: number, isRetry = false) => {
        if (loading && !isRetry) return;

        setLoading(true);
        setError(null);

        try {
            // const productResponse: any = await fetchProducts(page);
            const reelsResponse: any = await fetchReels(page);

            // setProducts(prev =>
            //     page === 1 ? productResponse.products : [...prev, ...productResponse.products]
            // );
            setReels(prev =>
                page === 1 ? reelsResponse.reels : [...prev, ...reelsResponse.reels]
            );
            setHasMore(reelsResponse.hasMore);
            setCurrentPage(reelsResponse.currentPage);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
            setInitialLoading(false);
        }
    }, [loading]);

    const loadMore = useCallback(() => {
        if (hasMore && !loading) {
            loadProducts(currentPage + 1);
        }
    }, [hasMore, loading, currentPage, loadProducts]);

    const retry = useCallback(() => {
        if (products.length === 0) {
            setCurrentPage(1);
            loadProducts(1, true);
        } else {
            loadProducts(currentPage + 1, true);
        }
    }, [products.length, currentPage, loadProducts]);

    // // Load initial products
    useEffect(() => {
        loadProducts(1);
    }, []);

    return {
        products,
        reels,
        setReels,
        loading: loading && !initialLoading,
        error,
        hasMore,
        loadMore,
        retry,
        setLoading,
        loadProducts,
        page: currentPage
    };
};