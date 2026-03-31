"use client";

import React, { useState } from 'react';
import defaultImage from "../../../assets/images/default_product_image.png"
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { useRouter } from 'next/navigation';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { del } from '@/lib/api';
import { _SUCCESS } from '@/lib/toastStyles';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { fetchProducts } from '@/service/productService';
import Image from 'next/image';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
interface ProductCardProps {
    product: any;
    index: number;
    fetchProducts?: any
    page?: any,
    isEditDelete?: boolean
}

const ProductCard: React.FC<ProductCardProps> = ({ product, index, fetchProducts, page, isEditDelete = true }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const mainImage = product?.images?.find((img: any) => img?.main_image);
    const displayImage = mainImage || product?.images?.[0];

    const initialSrc = displayImage?.src?.trim() ? displayImage.src : defaultImage;
    const [imgSrc, setImgSrc] = useState(initialSrc);

    const router = useRouter();

    const [imageError, setImageError] = useState(false);


    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const handleDelete = async () => {
        try {
            const res = await del(`/seller-product/${product?.id}`);
            if (res?.data?.success) {
                _SUCCESS("Product deleted successfully");
                fetchProducts(1, true);
                setIsDeleteModalOpen(false)
                // loadProducts(page, true)
                // setLoading(true)
                // setIsDeleteModalOpen(false);
            }
        } catch (error) {
            console.log(error);
        }
    };


    // console.log(displayImage, "imageError")

    return (
        <div className=""
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="img_wrap">
                <FallbackImage src={imgSrc} defaultSrc={defaultImage} height={600} width={500} />
                {/* <Image
                    src={!imageError ? imgSrc : defaultImage}
                    alt={displayImage?.alt || product.name}
                    className={` ${imageError ? 'imgError' : ''}`}
                    // onLoad={() => {
                    //     console.log("Image loaded");
                    //     setImageLoaded(true);
                    // }}
                    width={500}
                    height={600}
                    onError={() => {
                        console.warn("Image failed to load, using fallback.");
                        setImgSrc(defaultImage);
                        setImageError(true);
                    }}
                    loading="lazy"
                /> */}
            </div>

            <div className="details">
                <h4 className='name'>{product.name}</h4>
                <p className="desc">{product.description}</p>
                <div className='flex justify-between items-center'>
                    <p className='amount'>₹{product.mrp}</p>
                    {
                        isEditDelete && <div className='flex justify-end items-center gap-2'>
                            < CustomTooltip content="Info" >
                                <i className="fa-solid fa-pen-to-square  cursor-pointer" onClick={() => router?.push(`/seller/create-product/?id=${product?.id}`)}></i>
                            </CustomTooltip>
                            < CustomTooltip content="Delete">
                                <i className="fa-solid fa-trash-can cursor-pointer" onClick={() => setIsDeleteModalOpen(true)} style={{ color: "red" }}></i>
                            </CustomTooltip>
                        </div>
                    }
                </div>
            </div>


            <CommonModal open={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Product" className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div>
                    <p>Are you sure you want to delete this product?</p>
                    <div className='flex justify-end'>
                        <button className='common_btn2' onClick={handleDelete}>Delete</button>
                    </div>
                </div>
            </CommonModal>
        </div>
    );
};

export default React.memo(ProductCard);