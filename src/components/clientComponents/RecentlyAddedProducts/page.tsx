"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import defaultImage from '../../../assets/images/default_product_image.png';
import { _ERROR } from '@/lib/toastStyles';
import { put } from '@/lib/api';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { useRouter } from 'next/navigation';

const RecentlyAddedProducts = ({ userID }: any) => {
    const [productData, setProductData] = useState([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const fetchProducts = async () => {
        try {
            const payload = {
                page: 1,
                rowsPerPage: 6,
                link: userID
            };
            const products = await put("/customer/products", payload);
            setProductData(products?.data?.data?.Products || []);
        } catch (error) {
            _ERROR("Failed to fetch products.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    return (
        <div className="RecentlyAdd_Products cardbox">
            <h4 className="cardhead">Recently Added Products</h4>

            {loading ? (
                <p>Loading...</p>
            ) : productData.length === 0 ? (
                <p>No products found.</p>
            ) : (
                productData.map((product: any) => {
                    const mainImage = product.images?.find((img: any) => img.main_image);
                    const displayImage = mainImage || product.images?.[0];
                    const imageSrc = displayImage?.src?.trim() || defaultImage;

                    return (
                        <div className="Recentproduct_box" key={product.id}>
                            <div className="left">
                                <div className="img_wrap">
                                    <FallbackImage src={imageSrc} defaultSrc={defaultImage} height={60} width={60} />
                                    {/* <Image
                                        src={imageSrc}
                                        alt={displayImage?.alt || product.name}
                                        width={60}
                                        height={60}
                                        className="img"
                                        onError={(e) => {
                                            e.currentTarget.src = defaultImage.src;
                                        }}
                                    /> */}
                                </div>
                                <div className="details !max-w-[200px]">
                                    <h6 className="name !text-[15px]">{product.name.length > 20 ? product.name.slice(0, 20) + "..." : product.name}</h6>
                                    <p className="SellerName">
                                        {product.seller?.first_name} {product.seller?.last_name}
                                    </p>
                                </div>

                            </div>
                            <button className="btn View_btn !max-w-[65px]"
                                onClick={() => router.push(`/products/${product?.slug}`)}
                            >View</button>
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default RecentlyAddedProducts;
