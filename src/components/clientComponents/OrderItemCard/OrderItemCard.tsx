'use client';

import { useState } from "react";
import { ProductImage } from "../ProductImage/ProductImage";

export const OrderItemCard: React.FC<{ item: any }> = ({ item }) => {
    const [imageHovered, setImageHovered] = useState(false);

    return (
        <div className="flex gap-4 !p-4 common_bg_color rounded-lg transition-all duration-200 hover:bg-gray-100">
            <div
                className="relative"
                onMouseEnter={() => setImageHovered(true)}
                onMouseLeave={() => setImageHovered(false)}
            >
                <ProductImage images={item.item_metadata.images} name={item.item_metadata.name} />
                {imageHovered && (
                    <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs !px-2 !py-1 rounded-full animate-bounce">
                        x{item.item_quantity}
                    </div>
                )}
            </div>

            <div className="flex-1 min-w-0 ">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="font-medium truncate mb-1">{item.item_metadata.name}</span>
                        <span className="text-sm">SKU: {item.item_metadata.sku}</span>
                    </div>
                    <span className="text-xs ">Qty: {item.item_quantity}</span>
                </div>

                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium ">{`Price: ₹${item.total_item_amount}`}</span>
                </div>

                <div className="flex flex-wrap gap-1 !my-2">
                    {item.item_metadata.attributes.map((attr: any, index: any) => {
                        const isColorAttr = attr.name.trim().toLowerCase() === "colour";
                        return (
                            <span
                                key={index}
                                className="inline-flex items-center !px-2 !py-0.5 text-xs font-medium common_bg_color common_border rounded"
                            >
                                {isColorAttr ? (
                                    <>
                                        {attr.name}:
                                        {attr.values.map((color: any, i: any) => (
                                            <span
                                                key={i}
                                                className="inline-block w-3 h-3 rounded-full !ml-1 "
                                                style={{ backgroundColor: color }}
                                            ></span>
                                        ))}
                                    </>
                                ) : (
                                    <>
                                        {attr.name}: {attr.values.join(", ")}
                                    </>
                                )}
                            </span>
                        );
                    })}
                </div>

            </div>
        </div>
    );
};