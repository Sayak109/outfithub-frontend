'use client';

import { put } from "@/lib/api";
import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
    Package,
    Clock,
    CheckCircle,
    XCircle,
    Truck,
    ShoppingCart,
    ShoppingBasket,
} from "lucide-react";
import { OrderCard } from "@/components/clientComponents/OrderCard/OrderCard";
import ProductLoader from "@/components/clientComponents/ProductLoader/ProductLoader";

interface OrderItem {
    id: string;
    item_quantity: number;
    item_metadata: {
        id: string;
        name: string;
        sku: string;
        mrp: string;
        shipping: string;
        tax: number;
        categories: string[];
        attributes: {
            name: string;
            values: string[];
        }[];
        seller_id: string;
        images: {
            id: string;
            name: string;
            src: string;
            main_image: boolean;
        }[];
    };
    total_item_amount: string;
    seller_id: string;
    seller: {
        first_name: string;
        last_name: string;
        email: string;
        phone_no: string | null;
        sellerProfile: {
            business_name: string;
            business_tag: string;
        } | null;
    };
    order_status: {
        id: string;
        title: string;
    };
}

interface Order {
    id: string;
    payment_status: string;
    amount: string;
    order_date: string;
    customer: {
        first_name: string;
        last_name: string;
        email: string;
        phone_no: string;
    };
    order_items: OrderItem[];
    order_details: {
        order_amount: string;
        order_status: {
            id: string;
            title: string;
        };
        billing: {
            metadata: {
                address1: string;
                first_name: string;
                last_name: string;
                mobile_no: number;
                city: string;
                state: string;
                landmark: string;
                pincode: number;
                type: string;
            };
        };
        shipping: {
            metadata: {
                address1: string;
                first_name: string;
                last_name: string;
                mobile_no: number;
                city: string;
                state: string;
                landmark: string;
                pincode: number;
                type: string;
            };
        };
    };
}

const tabs = [
    { id: 0, name: "All", icon: Package },
    { id: 1, name: "Pending", icon: Package },
    { id: 2, name: "Processing", icon: Clock },
    { id: 3, name: "Confirmed", icon: Package },
    { id: 4, name: "Shipped", icon: Truck },
    { id: 5, name: "Delivered", icon: Truck },
    { id: 6, name: "Cancelled", icon: CheckCircle },
    { id: 11, name: "Return Processing", icon: XCircle },
    { id: 10, name: "Returned", icon: XCircle },
];

export default function OrderPage() {
    return <OrderPageContent />;
}

const OrderPageContent = () => {
    const [allOrders, setAllOrders] = useState<Order[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    // infinite scroll states
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const observer = useRef<IntersectionObserver | null>(null);

    const fetchAllOrders = async (pageNum = 1) => {
        setIsLoading(true);
        const payload = {
            page: pageNum,
            rowsPerPage: 10,
            search: searchTerm,
            sort: activeTab === 0 ? 0 : activeTab,
        };

        try {
            const res = await put(`/orders/seller`, payload);
            if (res?.data?.success) {
                const { orders, total } = res.data.data;

                setAllOrders((prev) =>
                    pageNum === 1 ? orders : [...prev, ...orders]
                );

                setHasMore(pageNum * payload.rowsPerPage < total);
            }
        } catch (error: any) {
            console.error("Error fetching orders", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setPage(1);
        setAllOrders([]);
        fetchAllOrders(1);
    }, [activeTab, searchTerm]);

    // Infinite scroll observer
    const lastItemRef = useCallback(
        (node: HTMLDivElement) => {
            if (isLoading) return;
            if (observer.current) observer.current.disconnect();
            observer.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && hasMore) {
                    setPage((prev) => prev + 1);
                }
            });
            if (node) observer.current.observe(node);
        },
        [isLoading, hasMore]
    );

    useEffect(() => {
        if (page > 1) {
            fetchAllOrders(page);
        }
    }, [page]);

    // flatten items
    const flattenedItems = useMemo(() => {
        const items = allOrders.flatMap((order) =>
            order.order_items.map((item) => ({ order, item }))
        );

        if (activeTab === 0) return items;
        return items.filter(
            ({ item }) => String(item.order_status?.id) === String(activeTab)
        );
    }, [allOrders, activeTab]);

    // stats per tab
    const stats = useMemo(() => {
        const counts: Record<string, number> = {
            all: 0,
            pending: 0,
            processing: 0,
            confirmed: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0,
            returned: 0,
        };

        allOrders.forEach((order) => {
            order.order_items.forEach((item) => {
                const status = item.order_status?.title?.toLowerCase();
                counts.all += 1;
                if (status && counts[status] !== undefined) {
                    counts[status] += 1;
                }
            });
        });

        return counts;
    }, [allOrders]);

    return (
        <div>
            <h1 className="heading"><ShoppingBasket />Orders</h1>

            {/* Tabs */}
            <div className="common_bg_color rounded-lg shadow-sm !mb-4 overflow-hidden">
                <div className="flex overflow-x-auto gap-4 !p-2">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const count =
                            tab.id === 0
                                ? stats.all
                                : stats[tab.name.toLowerCase()] ?? 0;
                        const isActive = activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`common_border cursor-pointer rounded-full flex items-center gap-2 !px-4 !py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 ${isActive ? "bg-[var(--sk-secondary-color)] text-white" : ""
                                    }`}
                            >
                                <Icon className="h-4 w-4" />
                                <span className="hidden sm:inline">{tab.name}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Orders Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {flattenedItems.map((row, index) => {
                    const isLast = index === flattenedItems.length - 1;
                    if (isLast) {
                        return (
                            <div ref={lastItemRef} key={row.item.id}>
                                <OrderCard
                                    order={row.order}
                                    item={row.item}
                                    path="seller"
                                />
                            </div>
                        );
                    }
                    return (
                        <OrderCard
                            key={row.item.id}
                            order={row.order}
                            item={row.item}
                            path="seller"
                        />
                    );
                })}
            </div>

            {/* Loading + No more */}
            {isLoading && (
                <div className="min-h-[40vh] flex items-center justify-center !py-6">
                    <ProductLoader />
                </div>
            )}
            {!hasMore && !isLoading && (
                <div className="text-center !py-4 text-gray-500">
                    No more orders
                </div>
            )}
        </div>
    );
};
