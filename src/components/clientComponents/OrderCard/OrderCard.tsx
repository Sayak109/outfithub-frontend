"use client";

import { MapPin, Package, Phone } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { OrderStatusColors } from "@/lib/seed.enum";
import Image from "next/image";
import { formatDate } from "@/lib/common";
import noproductImage from "../../../assets/images/default_product_image.png"
import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";

export const OrderCard: React.FC<{ order: any; item: any; path?: string }> = ({
    order,
    item,
    path,
}) => {
    console.log(item, "itemsfhuserewyrweyruyewruy")
    const [isHovered, setIsHovered] = useState(false);
    const router = useRouter();

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div
            className={`common_bg_color rounded-md shadow-sm cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-2 transform`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() =>
                router.push(
                    path === "seller"
                        ? `/seller/my-orders/${order?.id}?pid=${item?.id}`
                        : `/orders/${order?.id}?pid=${item?.id}`
                )
            }
        >
            {/* Order + Buyer Info */}
            <div className="!px-4 !py-3 flex justify-between flex-wrap text-[12px] border-b common_border_color">
                <span>
                    Order ID:{" "}
                    <span className="common_text_color">
                        {order?.order_id || item?.id}
                    </span>
                </span>
                <span>
                    Sold To:{" "}
                    <span className="font-bold common_text_color capitalize">
                        {`${order?.order_details?.shipping?.metadata?.first_name} ${order?.order_details?.shipping?.metadata?.last_name}`}
                    </span>
                </span>
            </div>

            {/* Supplier */}
            <div className="!px-4 !py-2 flex justify-between flex-wrap text-[12px] border-b common_border_color">
                <span>
                    Supplier:{" "}
                    <span className="common_text_color">
                        {item?.seller.sellerProfile?.business_name}
                    </span>
                </span>
            </div>

            {/* Item Info */}
            <div className="flex items-center justify-between !px-4 !py-2">
                <div className="flex flex-col items-start gap-3">
                    <div className="flex gap-3">
                        <div
                            className={`w-12 h-12 rounded-lg overflow-hidden transform transition-transform duration-200 ${isHovered ? "scale-110" : ""
                                }`}
                        >
                            {/* <Image
                                src={item.item_metadata.images[0].src}
                                alt={item.item_metadata.name}
                                className="w-full h-full object-cover"
                                height={400}
                                width={400}
                            /> */}
                            <FallbackImage
                                defaultSrc={noproductImage}
                                src={item.item_metadata.images[0].src}
                                alt={item.item_metadata.name}
                                className="w-full h-full object-cover"
                                height={400}
                                width={400}
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="common_text_color">
                                {item?.item_metadata?.name}
                            </span>
                            <span className="flex items-center gap-2 text-sm">
                                <span className="relative flex h-2.5 w-2.5">
                                    <span
                                        className={`animate-ping absolute inline-flex h-full w-full rounded-full ${OrderStatusColors[item.order_status.title.toLowerCase()]
                                            } opacity-75`}
                                    ></span>
                                    <span
                                        className={`${OrderStatusColors[item.order_status.title.toLowerCase()]
                                            } h-2.5 w-2.5 rounded-full`}
                                    ></span>
                                </span>
                                <span className="capitalize">{item?.order_status?.title}</span>
                                {` on ${formatDate(item.updated_at)}`}
                            </span>
                        </div>
                    </div>

                    {/* Attributes */}
                    <div className="flex flex-wrap items-start gap-1 !my-2 !pr-4">
                        {item.item_metadata.attributes.map(
                            (attr: any, index: number) => {
                                const isColorAttr =
                                    attr.name.trim().toLowerCase() === "colour";
                                return (
                                    <span
                                        key={index}
                                        className="inline-flex items-center !px-2 !py-0.5 text-xs font-medium common_bg_color common_border rounded"
                                    >
                                        {isColorAttr ? (
                                            <>
                                                {attr.name}:
                                                {attr.values.map((color: string, i: number) => (
                                                    <span
                                                        key={i}
                                                        className="inline-block w-3 h-3 rounded-full ml-1"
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
                            }
                        )}
                    </div>
                </div>

                <div className="text-right">
                    <i className="fa-solid fa-chevron-right"></i>
                </div>
            </div>
        </div>
    );
};
