'use client';

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { get } from "@/lib/api";
import { _ERROR } from "@/lib/toastStyles";
import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import { NoProductsFound } from "@/components/clientComponents/NoProductFound/NoProductFound";
import ProductLoader from "@/components/clientComponents/ProductLoader/ProductLoader";
import CustomTooltip from "@/components/CommonComponent/CommonTooltip/CommonTooltip";
import defaultImage from "../../assets/images/default_product_image.png";
import { ChevronRight } from "lucide-react";
import CategoryList from "../CategoryList/CategoryList";
import ProductSection from "../ProductSection/ProductSection";

export const ExplorePageContent = () => {
    const router = useRouter();
    const { slug } = useParams();

    const [allCategories, setAllCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<any>(null);
    const [selectedCategoryProducts, setSelectedCategoryProducts] = useState<any[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [expanded] = useState(false);
    const [productLimit, setProductLimit] = useState(6);

    // 1️⃣ Fetch categories only once on mount
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await get("/categories");
                if (response?.data?.success) {
                    const categories = response.data.data;
                    setAllCategories(categories);

                    // Select by slug (or default first)
                    const found = slug ? categories.find((c: any) => c.slug === slug) : categories[0];
                    setSelectedCategory(found || categories[0]);
                }
            } catch (err: any) {
                console.error("Error fetching categories:", err.message);
                _ERROR("Failed to fetch categories. Please try again later.");
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, [slug]); // Remove slug from dependencies to prevent re-fetching

    // 2️⃣ Handle slug change
    useEffect(() => {
        if (slug && allCategories.length > 0) {
            const found = allCategories.find((c: any) => c.slug === slug);
            if (found) setSelectedCategory(found);
        }
    }, [slug, allCategories]);

    const handleSelectedCategory = (category: any) => {
        setSelectedCategory(category);
        router.push(`/explore/${category?.slug}`);
    };

    // 3️⃣ Fetch products for selected category
    useEffect(() => {
        const fetchProducts = async () => {
            if (!selectedCategory) return;
            setLoading(true);
            try {
                const res = await get(`/categories/${selectedCategory.id}`);
                if (res?.data?.success) {
                    const filteredData = res.data.data.filter(
                        (subcategory: any) => subcategory.products && subcategory.products.length > 0
                    );
                    setSelectedCategoryProducts(filteredData);
                }
            } catch (err: any) {
                console.error("Error fetching products:", err.message);
                _ERROR("Failed to fetch products for the selected category.");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [selectedCategory]);

    // 4️⃣ Adjust product limit on resize
    useEffect(() => {
        const updateLimit = () => {
            if (window.innerWidth >= 1440) setProductLimit(10);
            else if (window.innerWidth >= 1024) setProductLimit(8);
            else setProductLimit(6);
        };
        updateLimit();
        window.addEventListener("resize", updateLimit);
        return () => window.removeEventListener("resize", updateLimit);
    }, []);

    return (
        <section className="Categories_sec !px-2 !mt-4">
            {/* Header */}
            <div className="flex justify-between items-center !pr-[10px] !mb-2">
                <span className="heading !mb-0 !ml-4 lg:!ml-7">Categories</span>
                <div className="flex gap-2 items-center">
                    <CustomTooltip content="Search">
                        <i
                            className="fa-solid fa-magnifying-glass cursor-pointer"
                            onClick={() => router.push("/search?query=")}
                        ></i>
                    </CustomTooltip>
                </div>
            </div>

            <div className="categoriespage_wrap">
                {/* Category List */}
                <CategoryList
                    allCategories={allCategories}
                    selectedCategory={selectedCategory}
                    handleSelectedCategory={handleSelectedCategory}
                />

                {/* Products */}
                <ProductSection
                    loading={loading}
                    selectedCategoryProducts={selectedCategoryProducts}
                    expanded={expanded}
                    productLimit={productLimit}
                    selectedCategory={selectedCategory}
                />
            </div>
        </section>
    );
};
