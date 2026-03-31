"use client";

import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import defaultImage from "../../assets/images/default_product_image.png";
import { memo } from "react";

interface Props {
    allCategories: any[];
    selectedCategory: any;
    handleSelectedCategory: (category: any) => void;
}

const CategoryList = ({ allCategories, selectedCategory, handleSelectedCategory }: Props) => {
    // Log only when allCategories is not null and is an array
    if (Array.isArray(allCategories)) {
        console.log(allCategories, "allCategories");
    }

    return (
        <div className="all_category">
            {allCategories?.length > 0 &&
                allCategories.map((category: any) => {
                    let imageToShow = category?.image;

                    // Fallback to subcategory image
                    if (!imageToShow) {
                        const subWithImage = category?.sub_categories?.find(
                            (sub: any) => sub?.image && sub?.image.trim() !== ""
                        );
                        imageToShow = subWithImage ? subWithImage.image : "";
                    }

                    return (
                        <div
                            className={`category_item ${selectedCategory?.id === category?.id ? "active" : ""
                                }`}
                            key={category?.id}
                            onClick={() => handleSelectedCategory(category)}
                        >
                            <div className="category_icon">
                                <FallbackImage
                                    src={imageToShow}
                                    defaultSrc={defaultImage}
                                    width={150}
                                    height={150}
                                />
                            </div>
                            <h4 className="category_name">{category?.name}</h4>
                        </div>
                    );
                })}
        </div>
    );
};

export default memo(CategoryList);
