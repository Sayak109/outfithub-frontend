"use client";
import { put } from "@/lib/api";
import { decryptData, decryptId } from "@/lib/common";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NoProductsFound } from "../clientComponents/NoProductFound/NoProductFound";
import ProductCard from "../clientComponents/productComponent/ProductCard";
import { Loader2, Package } from "lucide-react";
import Image from "next/image";
import { FallbackImage } from "../CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import defaultImage from "../../assets/images/userProfileImage.png"

// import { CheckCircleIcon } from "@heroicons/react/24/solid";

export default function SellerProfilePageComponent() {
    const params: any = useParams();
    const { sellerid } = params;

    console.log(sellerid, decryptId(sellerid), "sasfsefwerrwr");

    // const [products] = useState([
    //     { id: 1, name: "Running Shoes", image: "/products/shoes.jpg", price: "$79" },
    //     { id: 2, name: "T-Shirt", image: "/products/tshirt.jpg", price: "$25" },
    //     { id: 3, name: "Smart Watch", image: "/products/watch.jpg", price: "$129" },
    //     { id: 4, name: "Headphones", image: "/products/headphones.jpg", price: "$99" },
    // ]);


    // get seller details
    const [sellerDetails, setSellerDetails] = useState<any>(null);
    const [totalProduct, setTotalProduct] = useState(0);
    const PRODUCTS_PER_PAGE = 18;
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1)
    const isFetchingRef = useRef(false);
    const didFetchInitially = useRef(false);
    // fetch seller details using sellerid and setSellerDetails
    const getSellerDetails = async () => {
        try {
            const res = await put(`/seller/products/${decryptId(sellerid)}`, {
                "page": 1,
                "rowsPerPage": 1
            });
            if (res?.data?.success) {
                setSellerDetails(res?.data?.data?.Seller || null);
                setTotalProduct(res?.data?.data?.Total || 0);
            }
        } catch (error: any) {

        }
    };

    useEffect(() => {
        getSellerDetails();
    }, []);

    const getInitials = () => {
        return `${sellerDetails?.sellerProfile?.firstName[0] || 'U'}${sellerDetails?.sellerProfile?.lastName[0] || 'U'}`;
    };


    const fetchProducts = async (currentPage: number = 1, reset: boolean = false) => {
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;
        setLoading(true);
        try {
            const res = await put(`/seller/products/${decryptId(sellerid)}`, {
                page: currentPage,
                rowsPerPage: PRODUCTS_PER_PAGE,
            });

            if (res?.data?.success) {
                const newProducts = res.data.data?.Products || [];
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
        <div className="min-h-screen common_bg_color common_text_color !px-4 !py-5 !mt-5 rounded-md">
            {/* Profile Header */}
            <div className="flex sm:flex-row items-center gap-6 sm:gap-10 !mb-10 !p-2 common_border rounded-lg">
                <div className="relative w-32 h-32 rounded-full overflow-hidden  common_border_color">
                    {sellerDetails !== null && sellerDetails?.sellerProfile?.business_logo !== "" && sellerDetails?.sellerProfile?.business_logo !== null && sellerDetails?.sellerProfile?.business_logo !== undefined ? (
                        <FallbackImage src={sellerDetails?.sellerProfile?.business_logo} defaultSrc={defaultImage} height={600} width={600} className="!w-full !h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-[var(--sk-secondary-color)] flex items-center justify-center text-white text-3xl font-bold">
                            {getInitials()}
                        </div>
                    )}
                </div>

                <div className="text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                        <h2 className="text-2xl !m-0 ">{sellerDetails !== null ? sellerDetails?.sellerProfile?.business_name : ""}</h2>
                        {/* <CheckCircleIcon className="w-5 h-5 text-blue-500" /> */}
                    </div>
                    <p className="!mt-1 flex items-center gap-2 ">
                        <Package />
                        {`${totalProduct} Products`}
                    </p>
                </div>
            </div>

            {/* Product Section */}
            <div>
                <h3 className="text-xl font-semibold mb-4">Products</h3>

                <section className='productCatalogue_sec !px-2 !mt-4'>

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
                                            isEditDelete={false}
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
            </div>
        </div>
    );
}
