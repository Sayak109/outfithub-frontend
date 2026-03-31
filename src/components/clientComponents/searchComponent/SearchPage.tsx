"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { SearchBar } from './SearchBar';
import { FilterSection, FilterData } from './FilterSection';
import { ProductGrid } from './ProductGrid';
import { Pagination } from './Pagination';
import { Product } from './ProductCard';
import { SlidersHorizontal, X } from 'lucide-react';
import { get, put } from '@/lib/api';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import defaultImage from "../../../assets/images/default_product_image.png";
import { useClientAuth } from '@/contexts/ClientAuthContext';
import searchDefaultIcon from "../../../assets/images/clock.png";
import { useRouter, useSearchParams } from 'next/navigation';

const mockProducts: Product[] = [
    {
        id: 1,
        name: 'Premium Wireless Headphones with Noise Cancellation',
        slug: "",
        price: 299,
        originalPrice: 399,
        image: 'https://images.pexels.com/photos/3587478/pexels-photo-3587478.jpeg',
        rating: 4.5,
        isNew: true
    },
    {
        id: 2,
        name: 'Smartphone 13 Pro Max 256GB',
        slug: "",
        price: 1099,
        image: 'https://images.pexels.com/photos/607812/pexels-photo-607812.jpeg',
        rating: 4.8
    },
    {
        id: 3,
        name: 'Professional Camera DSLR Kit',
        slug: "",
        price: 899,
        originalPrice: 1199,
        image: 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg',
        rating: 4.6,
        isNew: true
    },
    {
        id: 4,
        name: 'Gaming Laptop 16" RTX Graphics',
        slug: "",
        price: 1599,
        image: 'https://images.pexels.com/photos/18105/pexels-photo.jpg',
        rating: 4.7
    },
    {
        id: 5,
        name: 'Wireless Bluetooth Speaker',
        slug: "",
        price: 149,
        originalPrice: 199,
        image: 'https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg',
        rating: 4.3
    },
    {
        id: 6,
        name: 'Smart Watch Series 8',
        slug: "",
        price: 399,
        image: 'https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg',
        rating: 4.4,
        isNew: true
    },
    {
        id: 7,
        name: 'Ergonomic Office Chair',
        slug: "",
        price: 299,
        originalPrice: 449,
        image: 'https://images.pexels.com/photos/1957477/pexels-photo-1957477.jpeg',
        rating: 4.2
    },
    {
        id: 8,
        name: 'LED Monitor 27" 4K Display',
        slug: "",
        price: 349,
        image: 'https://images.pexels.com/photos/777001/pexels-photo-777001.jpeg',
        rating: 4.6
    }
];

export const SearchContentPage: React.FC = () => {

    const { user } = useClientAuth();
    const searchParams = useSearchParams();
    const router = useRouter();
    const initialSearch = searchParams.get("query") || "";
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedTerm, setDebouncedTerm] = useState(searchTerm);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [showFilters, setShowFilters] = useState<any>({});
    const [filters, setFilters] = useState<any>({
        categoryIds: [],
        attributeIds: [],
        isNewCollection: true,
        // start_price: "",
        // end_price: "",
        sortBy: ''
    });


    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedTerm(searchTerm);
        }, 100); // 500ms debounce delay

        // Cleanup timeout if searchTerm changes before 500ms
        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const rowsPerPage = 1000;

    const [allSearchProducts, setSearchProducts] = useState<any>(null);
    const getAllSearchProducts = async () => {
        const payload = {
            "page": currentPage, // 1 , 2 ==> number
            "rowsPerPage": rowsPerPage, // 10 , 15 ==> number
            "search": debouncedTerm, // "Camera, "Electronics", "product"
            "categoryIds": filters.categoryIds, // [] ==> array with number
            "attributeIds": filters.attributeIds, // []  ==> array with number
            "isNewCollection": filters.isNewCollection, // true | false
            "start_price": filters.start_price, // 100 , 200 ==> number
            "end_price": filters.end_price, // 1000,2005, ===> number,
            "sortBy": filters.sortBy // "price_low_to_high", "", "price_high_to_low", "latest" ===> string (default latest)
        }
        if (debouncedTerm.trim() === "") {
            setSearchProducts([]);
            return;
        } else {
            try {
                const res = await put('/search', payload);
                if (res?.data?.success) {
                    setShowFilters(res?.data?.data?.Filters)
                    const data = res?.data?.data?.Product?.map((product: any) => {
                        const mainImage = product?.images?.find((img: any) => img.main_image) || product?.images?.[0]
                        return {
                            id: product?.id,
                            name: product?.name,
                            slug: product?.slug,
                            price: product?.mrp,
                            image: mainImage.src || ""
                        }
                    })
                    setSearchProducts(data);
                }
            } catch (error) {
                console.error("Failed to fetch search products", error);
            }
        }
    }

    useEffect(() => {
        getAllSearchProducts();
    }, [debouncedTerm, filters])

    // Simulate API call
    const searchProducts = async () => {
        setLoading(true);
        // Simulate network delay
        // await new Promise(resolve => setTimeout(resolve, 500));
        setLoading(false);
    };

    useEffect(() => {
        searchProducts();
    }, [searchTerm, filters, currentPage]);

    const filteredProducts = useMemo(() => {
        const result = mockProducts.filter(product => {
            // Search filter
            if (searchTerm && !product.name.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false;
            }

            // Price filter
            if (product.price < filters.start_price || product.price > filters.end_price) {
                return false;
            }

            // New collection filter
            if (filters.isNewCollection && !product.isNew) {
                return false;
            }

            return true;
        });

        // Sort products
        switch (filters.sortBy) {
            case 'price_low_to_high':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price_high_to_low':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'latest':
            default:
                result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
                break;
        }

        return result;
    }, [searchTerm, filters]);

    const totalPages = Math.ceil(filteredProducts.length / rowsPerPage);
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);

        const params = new URLSearchParams(window.location.search);
        if (value.trim()) {
            params.set("query", value);
        } else {
            params.delete("query");
        }

        // update URL without refreshing
        router.replace(`?${params.toString()}`);
    };
    const handleSearchClear = () => {
        setSearchTerm("");
        setCurrentPage(1);

        const params = new URLSearchParams(window.location.search);
        params.delete("query");

        const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;

        router.replace(newUrl);
    };

    useEffect(() => {
        const urlSearch = searchParams.get("query") || "";
        if (urlSearch !== searchTerm) {
            setSearchTerm(urlSearch);
        }
    }, [searchParams]);


    const handleFiltersChange = (newFilters: FilterData) => {
        console.log("newFilters+++++++", newFilters);
        setFilters(newFilters);
        setCurrentPage(1);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };



    // get all popular search and recent search
    const [popularSearches, setPopularSearches] = useState<string[]>([]);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    const getPopularSearches = async () => {
        try {
            const res = await get('/search/popular-searches');
            if (res?.data?.success) {
                setPopularSearches(res?.data?.data);
                console.log(res?.data?.data, "popular searches");
            }
        } catch (error: any) {
            console.error("Failed to fetch popular searches", error);
        }
    }
    const getRecentSearches = async () => {
        try {
            const res = await get('/search/recent-searches');
            if (res?.data?.success) {
                setRecentSearches(res?.data?.data);
                console.log(res?.data?.data, "recent searches");
            }

        } catch (error: any) {
            if (error?.response?.status === 401) {
                console.warn("User is not authorized to access recent searches.");
            }
        }
    };

    useEffect(() => {
        getPopularSearches();
        getRecentSearches();
    }, [])

    useEffect(() => {
        let scrollY = 0;

        if (showMobileFilters) {
            // Save current scroll position
            scrollY = window.scrollY;
            document.body.style.position = "fixed";
            document.body.style.top = `-${scrollY}px`;
            document.body.style.left = "0";
            document.body.style.right = "0";
            document.body.style.overflow = "hidden";
            document.body.style.width = "100%";
        } else {
            // Restore scroll position
            const y = document.body.style.top;
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.left = "";
            document.body.style.right = "";
            document.body.style.overflow = "";
            document.body.style.width = "";
            if (y) {
                window.scrollTo(0, parseInt(y || "0") * -1);
            }
        }

        return () => {
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.left = "";
            document.body.style.right = "";
            document.body.style.overflow = "";
            document.body.style.width = "";
        };
    }, [showMobileFilters]);

    console.log(showMobileFilters, "showMobileFilters");

    return (
        <div className="">
            {/* Header */}
            <div className="sticky top-0 z-40">
                <div className="w-full">
                    <div className="flex items-center justify-between gap-2 !mb-1">
                        {searchTerm.trim() !== "" && <button
                            onClick={() => setShowMobileFilters(true)}
                            className="lg:hidden d-flex !p-[17px] rounded-lg common_bg_color common_border transition-colors duration-200"
                        >
                            <i className="fa-solid fa-filter"></i>
                        </button>}
                        <SearchBar
                            value={searchTerm}
                            onChange={handleSearchChange}
                            onClear={handleSearchClear}
                        />
                    </div>
                </div>
            </div>

            {
                searchTerm.trim() !== "" ? (
                    <div className="!mx-auto !px-2 sm:!px-6 lg:!px-2 !py-3">
                        <div className="flex gap-4">
                            <div className="hidden lg:block w-1/4">
                                <div className="sticky top-32">
                                    < FilterSection filters={filters} onFiltersChange={handleFiltersChange} showFilters={showFilters} />
                                </div>
                            </div>

                            {showMobileFilters && (
                                <div className="fixed inset-0 z-50 lg:hidden h-[94%]">
                                    <div className="absolute inset-0  bg-opacity-50" onClick={() => setShowMobileFilters(false)} />
                                    <div className="absolute right-0 bottom-0 top-[21px] w-full common_bg_color  overflow-y-auto">
                                        <div className=" common_border_color flex items-center justify-between">
                                            <h2 className="text-lg font-semibold">Filters</h2>
                                            <button
                                                onClick={() => setShowMobileFilters(false)}
                                                className="!p-2 hover:bg-gray-100 rounded-full"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                        <div className="p-4">
                                            <FilterSection filters={filters} onFiltersChange={handleFiltersChange} showMobileFilters={showMobileFilters} setShowMobileFilters={setShowMobileFilters} className='shadow-none overflow-auto relative  !pb-5 !mb-[80px] ' />
                                        </div>
                                    </div>
                                    <div className='w-full !pb-8 !pt-4  flex justify-end gap-2 !mt-4 !px-4 border-t common_border_color absolute bottom-0 common_bg_color'>
                                        <button className='common_btn2_active'>Clear filter</button>
                                        <button className='common_btn2'>Apply filter</button>
                                    </div>
                                </div>
                            )}

                            {/* Main Content */}
                            <div className="w-full">
                                {/* Results Header */}
                                <div className="flex items-center justify-between !mb-6">
                                    <div className="">
                                        Showing {allSearchProducts?.length} of {allSearchProducts?.length} products
                                        {searchTerm && (
                                            <span> for <span className="font-semibold cardhead">{`"${searchTerm}"`}</span></span>
                                        )}
                                    </div>
                                </div>

                                {/* Products Grid */}
                                <ProductGrid products={allSearchProducts} loading={loading} />

                                {/* Pagination */}
                                <Pagination
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={handlePageChange}
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div>
                        {user && recentSearches?.length > 0 && <RecentSearchComponent recentSearches={recentSearches} setDebouncedTerm={setDebouncedTerm} setSearchTerm={setSearchTerm} handleSearchChange={handleSearchChange} />}
                        <PopularSearchComponent popularSearches={popularSearches} setDebouncedTerm={setDebouncedTerm} setSearchTerm={setSearchTerm} handleSearchChange={handleSearchChange} />
                    </div>
                )
            }




        </div >
    );
};



const RecentSearchComponent = ({ recentSearches, setDebouncedTerm, setSearchTerm, handleSearchChange }: any) => {
    console.log(recentSearches, "popularSearches")
    return (
        <>
            {recentSearches && recentSearches?.length && <div>
                <p className="!mb-4 ">Recent Searches</p>
                <div className="grid grid-cols-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-8  gap-2">
                    {
                        recentSearches?.length > 0 && recentSearches?.map((search: any, index: number) => {
                            if (search?.query && search?.query.trim() !== "") {
                                return (
                                    <button key={index} className="!p-2 cursor-pointer flex flex-col items-center gap-0 justify-between rounded-lg " onClick={() => { setDebouncedTerm(search?.query); setSearchTerm(search?.query); handleSearchChange(search?.query) }}>
                                        <FallbackImage src={search?.image} defaultSrc={searchDefaultIcon} height={50} width={50} className='!h-[70px] !w-[70px] lg:!h-[50px] lg:!w-[50px]  rounded-full shadow-md' />
                                        <p className="text-[12px] lg:text-[18px] w-[90%] whitespace-nowrap overflow-hidden text-ellipsis">{search?.query}</p>
                                        {/* <i className="fa-solid fa-clock-rotate-left flex-start text-[var(--sk-secondary-color)]"></i> */}
                                    </button>
                                )
                            }
                        })
                    }
                </div>
            </div>}
        </>
    );
}


const PopularSearchComponent = ({ popularSearches, setDebouncedTerm, setSearchTerm, handleSearchChange }: any) => {
    console.log(popularSearches, "popularSearches")
    return (
        <>
            <div className="!mt-8">
                <p className="!mb-4">Popular Searches</p>
                <div className="grid grid-cols-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-8  gap-2">
                    {
                        popularSearches?.length > 0 && popularSearches?.map((search: any, index: number) => {
                            if (search?.query && search?.query.trim() !== "") {
                                return (
                                    <button key={index} className="!p-2 cursor-pointer flex flex-col items-center gap-0 justify-between rounded-lg " onClick={() => { setDebouncedTerm(search?.query); setSearchTerm(search?.query); handleSearchChange(search?.query) }}>
                                        <FallbackImage src={search?.image} defaultSrc={searchDefaultIcon} height={50} width={50} className='!h-[70px] !w-[70px] lg:!h-[50px] lg:!w-[50px]  rounded-full shadow-md' />
                                        <p className="text-[12px] lg:text-[18px] w-[90%] whitespace-nowrap overflow-hidden text-ellipsis">{search?.query}</p>
                                        {/* <i className="fa-solid fa-clock-rotate-left flex-start text-[var(--sk-secondary-color)]"></i> */}
                                    </button>
                                )
                            }
                        })
                    }
                </div>
            </div>
        </>
    );
}
