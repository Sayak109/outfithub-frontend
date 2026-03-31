"use client";

import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import ProductLoader from "@/components/clientComponents/ProductLoader/ProductLoader";
import { NoProductsFound } from "@/components/clientComponents/NoProductFound/NoProductFound";
import defaultImage from "../../assets/images/default_product_image.png";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
    loading: boolean;
    selectedCategoryProducts: any[] | null;
    expanded: boolean;
    productLimit: number;
    selectedCategory: any;
}

const ProductSection = ({
    loading,
    selectedCategoryProducts,
    expanded,
    productLimit,
    selectedCategory,
}: Props) => {
    const router = useRouter();


    // Log only when selectedCategoryProducts is not null
    if (selectedCategoryProducts !== null) {
        console.log(selectedCategoryProducts, "selectedCategoryProducts");
    }

    return (
        <div className="all_products">
            <div className="cardbox">
                {loading ? (
                    <div className="h-full flex justify-center items-center p-10 relative overflow-hidden">
                        <ProductLoader />
                    </div>
                ) : !loading && selectedCategoryProducts !== null &&
                    selectedCategoryProducts &&
                    selectedCategoryProducts.length > 0 ? (
                    // Log only when selectedCategoryProducts is not null
                    (console.log(selectedCategoryProducts, "selectedCategoryProducts"),
                        selectedCategoryProducts.map((subcategory: any, index: any) => {
                            const totalProducts = subcategory.products.length;
                            const productsToShow =
                                expanded
                                    ? subcategory.products
                                    : totalProducts <= productLimit
                                        ? subcategory.products
                                        : subcategory.products.slice(0, productLimit - 1);

                            return (
                                <div key={index}>
                                    <div className="categoryitem_head" key={subcategory.id}>
                                        <h3 className="title">{subcategory?.sub_category?.name}</h3>
                                        <span className="line"></span>
                                    </div>

                                    <div className="categoryproduct_wrap">
                                        {productsToShow.map((product: any) => (
                                            <div
                                                className="categoryproduct_item common_bg_color cursor-pointer"
                                                key={product.id}
                                                onClick={() => router.push(`/products/${product?.slug}`)}
                                            >
                                                <div className="categoryproduct_img">
                                                    <FallbackImage
                                                        src={product.images?.[0]?.src}
                                                        defaultSrc={defaultImage}
                                                        height={550}
                                                        width={550}
                                                    />
                                                </div>
                                                <h4 className="categoryproduct_name">{product.name}</h4>
                                                <p className="categoryproduct_price">₹{product.mrp}</p>
                                            </div>
                                        ))}
                                        {!expanded &&
                                            subcategory.products.length > productLimit && (
                                                <div
                                                    className="categoryproduct_item common_bg_color cursor-pointer 
                                        flex flex-col items-center justify-center !pb-12"
                                                    onClick={() =>
                                                        router.push(
                                                            `/explore/${selectedCategory?.slug}/${subcategory?.sub_category?.slug}`
                                                        )
                                                    }
                                                >
                                                    <div className="categoryproduct_img flex items-center justify-center border border-[#2B96D5]">
                                                        <span className="text-center text-[#2B96D5]">
                                                            See All
                                                        </span>
                                                        <ChevronRight size={25} className="text-[#2B96D5]" />
                                                    </div>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            );
                        }))
                ) : (
                    !loading &&
                    selectedCategoryProducts?.length === 0 && (
                        <NoProductsFound categoryName={selectedCategory?.name} />
                    )
                )}
            </div>
        </div>

    );
};

export default ProductSection;
