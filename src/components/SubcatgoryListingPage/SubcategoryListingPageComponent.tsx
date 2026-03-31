'use client'

import { useEffect, useRef, useState } from 'react'
import { NoProductsFound } from '@/components/clientComponents/NoProductFound/NoProductFound';
import { get, put } from '@/lib/api';
import { Loader2, Package } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { ProductCard } from '@/components/clientComponents/searchComponent/ProductCard';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { formatIndianCurrency } from '@/lib/common';
import defaultImage from "../../assets/images/default_product_image.png";
import Link from 'next/link';

const SubcatgoryListingPageComponent = () => {

    const pathname = usePathname();
    const pathParts = pathname.split('/').filter(Boolean);
    const [subcategory, setSubcategory] = useState("");
    const [category, setCategory] = useState("");
    const [subcategoryId, setSubcategoryId] = useState(null);
    const categorySlug = pathParts[1] || '';
    const subcategorySlug = pathParts[2] || '';

    const PRODUCTS_PER_PAGE = 12;
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1)
    const isFetchingRef = useRef(false);
    const didFetchInitially = useRef(false);
    const router = useRouter();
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

    const GetSubCategory = async () => {
        try {
            // const res = await get('/categories');
            // const data = res?.data?.data

            // const category = data.find((cat: any) =>
            //     cat.slug === categorySlug
            // // setCategory(cat?.name)
            // );
            // if (!category) return;
            // const subcategory = category.sub_categories.find((sub: any) =>
            //     sub.slug === subcategorySlug
            // // subcategory(sub?.name)
            // );


            // const category = data.find((cat: any) => {
            //     if (cat.slug === categorySlug) {
            //         setCategory(cat?.name);
            //     }
            // });

            // if (!category) return;

            // const subcategory = category.sub_categories.find((sub: any) => {
            //     if (sub.slug === subcategorySlug) {
            //         setSubcategory(sub?.name);
            //     }
            // });

            // if (subcategory) {
            //     setSubcategoryId(subcategory.id);
            // }
            const res = await get('/categories');
            const data = res?.data?.data;

            const category = data.find((cat: any) => {
                if (cat.slug === categorySlug) {
                    setCategory(cat?.name);
                    return true;
                }
            });
            if (!category) return;
            const subcategory = category.sub_categories.find((sub: any) => {
                if (sub.slug === subcategorySlug) {
                    setSubcategory(sub?.name);
                    return true;
                }
            });

            if (subcategory) {
                setSubcategoryId(subcategory.id);
            }
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        if (categorySlug && subcategorySlug) {
            GetSubCategory();
        }
    }, [categorySlug, subcategorySlug]);

    console.log("subcategoryId", subcategoryId);



    const fetchProducts = async (currentPage: number = 1, reset: boolean = false) => {
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            if (subcategoryId) {
                const res = await put(`/subcategory/${subcategoryId}`, {
                    page: currentPage,
                    rowsPerPage: PRODUCTS_PER_PAGE,
                });

                if (res?.data?.success) {
                    const newProducts = res.data.data?.products || [];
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
        if (subcategoryId && !didFetchInitially.current) {
            didFetchInitially.current = true;
            fetchProducts(page);
        }
    }, [subcategoryId]);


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

    return (
        <>
            <div className="text-sm flex items-center gap-1  !mb-3 !ml-1 !mt-1">
                <Link href="/" className="text-[#A5A5A5]! hover:text-[#FF4500]! no-underline">
                    Home
                </Link>
                <span>/</span>
                <>
                    <Link
                        href={`/explore/${categorySlug}`}
                        className="text-[#A5A5A5]! hover:text-[#FF4500]! no-underline whitespace-nowrap"
                    >
                        {category}
                    </Link>
                    <span>/</span>
                </>
                <span className="font-medium whitespace-nowrap">{subcategory}</span>
            </div>
            <section className='productCatalogue_sec !px-2 !ml-1 !mt-5'>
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
                            const images = product?.images || [];
                            const mainImage = images.find((img: any) => img?.main_image && img?.src);
                            const fallbackImage = images.find((img: any) => img?.src);
                            const imageSrc = mainImage?.src || fallbackImage?.src || defaultImage;

                            return (
                                <div
                                    className='Catalogue_card cursor-pointer'
                                    key={product._id || index}
                                    onClick={() => router.push(`/products/${product?.slug}`)}
                                >
                                    <div>
                                        <div className="img_wrap">
                                            <FallbackImage
                                                height={500}
                                                width={500}
                                                src={imageSrc}
                                                defaultSrc={defaultImage} className="object-cover group-hover:scale-105 rounded-[10px]
                                                 transition-transform duration-500 !aspect-[5/5] " />
                                        </div>

                                        <div className="details">
                                            <h4 className='name'>{product.name}</h4>
                                            <div className='flex justify-between items-center'>
                                                <p className='amount'>{formatIndianCurrency(product?.mrp)}</p>
                                            </div>
                                        </div>
                                    </div>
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

export default SubcatgoryListingPageComponent