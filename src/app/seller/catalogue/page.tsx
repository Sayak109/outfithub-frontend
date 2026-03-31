"use client";
import ClientLayout from '@/components/clientComponents/Layout/page'
import { NoProductsFound } from '@/components/clientComponents/NoProductFound/NoProductFound';
import FloatingButton from '@/components/clientComponents/productComponent/FloatingButton'
import ProductCard from '@/components/clientComponents/productComponent/ProductCard';
import { ProductListing } from '@/components/clientComponents/productComponent/ProductListing'
import ValidSellerGuard from '@/components/clientComponents/ValidSellerGuard'
import { put } from '@/lib/api';
import { Loader2, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useRef, useState } from 'react'



const SellerCataloguePage = () => {
    return (
        <ClientLayout>
            <ValidSellerGuard>
                <SellerCatalogue />
            </ValidSellerGuard>
        </ClientLayout>
    )
}
export default SellerCataloguePage;



// const SellerCatalogue = () => {
//     return (
//         <div>
//             <ProductListing />
//             <FloatingButton path={"/seller/create-product"} />
//         </div>
//     )
// }

const SellerCatalogue = () => {
    const PRODUCTS_PER_PAGE = 18;
    const router = useRouter();

    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1)
    const isFetchingRef = useRef(false);
    const didFetchInitially = useRef(false);

    // const fetchProducts = async (currentPage: number) => {
    //     if (isFetchingRef.current) return;
    //     isFetchingRef.current = true;
    //     setLoading(true);

    //     try {
    //         const res = await put("/seller-product", {
    //             page: currentPage,
    //             rowsPerPage: PRODUCTS_PER_PAGE,
    //         });

    //         if (res?.data?.success) {
    //             const newProducts = res.data.data?.Product || [];
    //             const total = res?.data.data?.Total || 0;
    //             const totalPages = Math.ceil(total / PRODUCTS_PER_PAGE);

    //             setProducts(prev => [...prev, ...newProducts]);
    //             setHasMore(currentPage < totalPages);

    //             if (currentPage < totalPages) {
    //                 setPage(prev => prev + 1);
    //             }
    //         }
    //     } catch (err) {
    //         console.error("Failed to fetch products", err);
    //     } finally {
    //         setLoading(false);
    //         isFetchingRef.current = false;
    //     }
    // };


    const fetchProducts = async (currentPage: number = 1, reset: boolean = false) => {
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            const res = await put("/seller-product", {
                page: currentPage,
                rowsPerPage: PRODUCTS_PER_PAGE,
            });

            if (res?.data?.success) {
                const newProducts = res.data.data?.Product || [];
                const total = res?.data.data?.Total || 0;
                const totalPages = Math.ceil(total / PRODUCTS_PER_PAGE);

                setProducts(prev =>
                    reset ? newProducts : [...prev, ...newProducts]
                );

                setHasMore(currentPage < totalPages);

                if (!reset && currentPage < totalPages) {
                    setPage(prev => prev + 1);
                } else if (reset) {
                    setPage(2);
                }
            }
        } catch (err) {
            setLoading(false);
            console.error("Failed to fetch products", err);
        } finally {
            setLoading(false);
            isFetchingRef.current = false;
        }
    };

    useEffect(() => {
        if (!didFetchInitially.current) {
            didFetchInitially.current = true;
            fetchProducts(page);
        }
    }, []);


    useEffect(() => {
        const handleScroll = () => {
            if (
                window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 &&
                hasMore &&
                !loading
            ) {
                fetchProducts(page);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [hasMore, loading, page]);



    const ProductSkeleton = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
            <div className="w-full h-64 bg-gray-200"></div>
            <div className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-3"></div>
                <div className="flex items-center justify-between">
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                    <div className="h-8 bg-gray-200 rounded w-20"></div>
                </div>
            </div>
        </div>
    );

    return (
        <>

            <section className='productCatalogue_sec !px-2 !mt-4'>

                <div className="sectiontop_wrap !mb-3">
                    <p className='heading'><Package /> Products</p>
                    <button className="common_btn2" onClick={() => router.push("/seller/create-product")}>
                        <i className="fa-solid fa-plus"></i> Add Product
                    </button>

                </div>

                {loading && products.length === 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 !mb-8">
                        {[...Array(4)].map((_, index) => (
                            <ProductSkeleton key={`skeleton-${index}`} />
                        ))}
                    </div>
                ) : !loading && products.length === 0 ? (
                    <div className='flex justify-center items-center'>
                        <div key="no-products">
                            <NoProductsFound />
                        </div>
                    </div>
                ) : (
                    <div className="Cataloguecard_wrap">
                        {products.map((product, index) => {
                            const isLast = index === products.length - 1;

                            return (
                                <div
                                    className='Catalogue_card'
                                    key={product._id || index}
                                // ref={isLast ? lastElementRef : null}
                                >
                                    <ProductCard
                                        product={product}
                                        index={index}
                                        fetchProducts={fetchProducts}
                                        page={page}
                                    />
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Loading Indicator */}

            {loading && (
                <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                    <span className="ml-2 text-gray-600">Loading more products...</span>
                </div>
            )}

            {/* End of Results */}
            {!hasMore && !loading && products.length > 0 && (
                <div className="text-center py-8 text-gray-500">
                    <div className="inline-flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        <span>{`You've reached the end of the list!`}</span>
                    </div>
                </div>
            )}

        </>
    )
}
