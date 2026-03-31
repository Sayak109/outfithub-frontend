"use client";
import React from 'react';
import { Heart, Router, ShoppingCart, Star } from 'lucide-react';
import Image from 'next/image';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import defaultImage from "../../../assets/images/default_product_image.png";
import { formatIndianCurrency } from '@/lib/common';
import { useRouter } from 'next/navigation';

export interface Product {
    id: number;
    name: string;
    slug: string,
    price: number;
    originalPrice?: number;
    image: string;
    rating: number;
    isNew?: boolean;
}

interface ProductCardProps {
    product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    console.log(product, "product++++++++");
    return (
        // <div className="group relative common_bg_color rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
        //     <div className="relative overflow-hidden !p-2">
        //         <FallbackImage height={500} width={500} src={product.image} defaultSrc={defaultImage} className="object-cover group-hover:scale-105 rounded-md transition-transform duration-500 !aspect-[5/5]" />
        //         <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 space-y-2">
        //             <button className="!p-2  rounded-full shadow-lg common_bg_color hover:text-red-500 transition-colors duration-200">
        //                 <Heart className="w-4 h-4" />
        //             </button>
        //         </div>
        //     </div>

        //     <div className="!p-4">
        //         <p className="cardhead  font-semibold text-sm !mb-2 !line-clamp-2 transition-colors duration-200">
        //             {product.name}
        //         </p>

        //         <div className="flex items-center justify-between">
        //             <div className="flex items-center !space-x-2">
        //                 <span className="">{formatIndianCurrency(product?.price)}</span>
        //             </div>
        //         </div>
        //     </div>
        // </div>


        // <div className=" common_bg_color !p-[15px] rounded-[15px]" key={product.id}>
        //     <div className="categoryproduct_img">
        //         <FallbackImage height={500} width={500} src={product.image} defaultSrc={defaultImage} className="object-cover group-hover:scale-105 rounded-[10px] transition-transform duration-500 !aspect-[5/5] " />
        //     </div>
        //     <h4 className="categoryproduct_name !mt-3">{product.name}</h4>
        //     {/* <p className="categoryproduct_description">{product.description}</p> */}
        //     <p className="categoryproduct_price">{formatIndianCurrency(product?.price)}</p>
        // </div>

        <div>
            <div className="img_wrap">

                <FallbackImage
                    height={500}
                    width={500}
                    src={product.image}
                    defaultSrc={defaultImage} className="object-cover group-hover:scale-105 rounded-[10px] transition-transform duration-500 !aspect-[5/5] " />
            </div>

            <div className="details">
                <h4 className='name'>{product.name}</h4>
                <div className='flex justify-between items-center'>
                    <p className='amount'>{formatIndianCurrency(product?.price)}</p>
                </div>
            </div>
        </div>

    );
};