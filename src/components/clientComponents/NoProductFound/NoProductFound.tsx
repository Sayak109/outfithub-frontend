import React, { useState, useEffect } from 'react';
import { Package, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';
import logoDarkShort from "../../../assets/images/logoImg/logoDarkShort.png";
import logoLightShort from "../../../assets/images/logoImg/logoLightShort.png";
import product from "../../../assets/images/logoImg/product.png";
import productDark from "../../../assets/images/logoImg/productDark.png";
import Image from 'next/image';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';


interface NoProductsFoundProps {
    categoryName?: string;
}

export const NoProductsFound: React.FC<NoProductsFoundProps> = ({
    categoryName,
}) => {
    const { theme } = useThemeContext();

    return (
        // <div className="  !h-[75vh] flex justify-center items-center !p-10 relative overflow-hidden">
        //     <div className="relative z-10 text-center  mx-auto !w-full  ">
        //         <div className='aspect-[5/4] w-[25vw] !mx-auto flex items-center justify-center'>
        //             <Image
        //                 src={theme === "dark" ? productDark : product}
        //                 alt="Logo"
        //                 className=""
        //                 height={1000}
        //                 width={1000}
        //             />
        //         </div>
        //         <div className="!space-y-6 !mb-10">
        //             <div className=" !mt-4 text-[18px] animate-slide-in">
        //                 <p className="">
        //                     No products available in <span className="font-semibold text-[var(--sk-primary-color)]">{categoryName}</span> category
        //                 </p>
        //                 <span className="text-[15px]">
        //                     {`This category is currently empty, but don't worry! Check out these related categories that might interest you.`}
        //                 </span>
        //             </div>
        //         </div>
        //     </div>
        // </div>

        <div className="no-products-container">
            <div className="no-products-content">
                <div className="no-products-image-wrapper">
                    <Image
                        src={theme === "dark" ? productDark : product}
                        alt="Logo"
                        height={1000}
                        width={1000}
                    />
                </div>
                {categoryName && <div className="no-products-text-section">
                    <div className="no-products-message animate-slide-in">
                        <p>
                            No products available in{" "}
                            <span className="category-name">{categoryName}</span> category
                        </p>
                        <span className="no-products-subtext">
                            {`This category is currently empty, but don't worry! Check out these related categories that might interest you.`}
                        </span>
                    </div>
                </div>}
            </div>
        </div>

    );
};