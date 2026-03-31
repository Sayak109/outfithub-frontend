"use client";

import React from 'react';
import { ProductCard, Product } from './ProductCard';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProductGridProps {
    products: Product[];
    loading: boolean;
}

export const ProductGrid: React.FC<ProductGridProps> = ({ products, loading }) => {
    const router = useRouter();

    if (loading) {
        return (
            <div className="w-full flex items-center justify-center !py-20">
                <div className="text-center">
                    <Loader className="w-8 h-8 animate-spin text-blue-600 !mx-auto !mb-4" />
                    <p className="">Loading products...</p>
                </div>
            </div>
        );
    }

    if (products?.length === 0) {
        return (
            <div className="text-center !py-20">
                <div className="w-24 h-24 common_bg_color rounded-full !mx-auto !mb-4 flex items-center justify-center">
                    <span className="text-3xl text-gray-400">🔍</span>
                </div>
                <h3 className="!mb-2 font-semibold">No products found</h3>
                <p className="">Try adjusting your search or filters</p>
            </div>
        );
    }

    return (
        <div className="Cataloguecard_wrap">
            {products?.map((product, index) => (
                <div
                    key={product.id}
                    className="animate-fadeInUp Catalogue_card cursor-pointer"
                    style={{ animationDelay: `${index * 100}ms` }}
                    onClick={() => router.push(`/products/${product?.slug}`)}
                >
                    <ProductCard product={product} />
                </div>
            ))}
        </div>
    );
};

