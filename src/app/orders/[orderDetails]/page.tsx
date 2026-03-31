"use client";
import { get } from '@/lib/api';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { Phone, User } from 'lucide-react';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs, FreeMode } from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import defaultImage from '../../../assets/images/default_product_image.png';
import Image from 'next/image';
import { formatDate, formatSmartDateTime, shiprocketFormatDate } from '@/lib/common';
import {
    Package,
    Truck,
    MapPin,
    CheckCircle,
    Clock,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';


type TrackingEvent = {
    id: string;
    status: string;
    date: string;
    time: string;
    description: string;
    details?: string[];
    location?: string;
    completed: boolean;
    active: boolean;
};

const OrderDetailsPage = () => {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const productId = searchParams?.get("pid");
    const orderId = params?.orderDetails;
    const { theme } = useThemeContext();
    // console.log(orderId, productId, "paramsOrderDetailsPage")

    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [orderDetails, setOrderDetails] = useState<any>(null);
    const [currentProduct, setCurrentProduct] = useState<any>(null);
    const [otherProducts, setOtherProducts] = useState<any>(null);
    const [totalPriceAndShipping, setTotalPriceAndShipping] = useState<any>(null);
    const [discountedAmount, setDiscountedAmount] = useState<any>(null);
    const [couponcode, setCouponcode] = useState<any>(null);
    const [finalAmount, setFinalAmount] = useState<any>(null);
    const getOrderDetailsById = async () => {
        try {
            const res = await get(`/customer/order/${orderId}`);
            if (res?.data?.success) {
                setOrderDetails(res?.data?.data);
                const productDetails = res?.data?.data
                const currentProduct = productDetails?.order_items?.filter((product: any) => product?.id === productId)[0];
                setCurrentProduct(currentProduct);
                const otherProducts = productDetails?.order_items?.filter((product: any) => product?.id !== productId);
                const totals = productDetails?.order_items?.reduce(
                    (acc: any, item: any) => {
                        const shipping = parseFloat(item.item_metadata.shipping) || 0;
                        const mrp = parseFloat(item.item_metadata.mrp) || 0;

                        acc.totalShipping += shipping * item.item_quantity;
                        acc.totalMRP += mrp * item.item_quantity;

                        return acc;
                    },
                    { totalShipping: 0, totalMRP: 0 }
                );
                const discountAmount = parseFloat(productDetails?.order_details?.discount_amount)
                setCouponcode(productDetails?.order_details?.coupon_metadata?.code)
                const finalAmount = ((totals.totalMRP - discountAmount) + totals.totalShipping);
                setFinalAmount(finalAmount);
                setDiscountedAmount(parseFloat(productDetails?.order_details?.discount_amount));
                setTotalPriceAndShipping(totals);
                // console.log(finalAmount, "finalAmount")
                setOtherProducts(otherProducts);
                // console.log(res?.data?.data, "order details");
                // console.log(currentProduct, "order details2");
            }
        } catch (error: any) {
            console.log(error, "error")
        }
    }

    console.log(orderDetails, "orderDetails")
    // console.log(currentProduct, "currentProduct")

    useEffect(() => {
        if (orderId && productId) {
            getOrderDetailsById();
        }
    }, [orderId, productId])

    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({})
    const [rating, setRating] = useState(0)
    const [hoveredStar, setHoveredStar] = useState(0);


    const toggleSection = (section: string) => {
        setExpandedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }))
    }

    const handleStarClick = (starIndex: number) => {
        setRating(starIndex)
    }

    const handleStarHover = (starIndex: number) => {
        setHoveredStar(starIndex)
    };


    const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());


    const trackingData: any[] = [
        {
            id: '1',
            status: 'Confirmed',
            date: 'Tue, 12th Aug',
            time: '25 - 9:10am',
            description: 'Your Order has been placed.',
            details: [
                'Seller has processed your order.',
                'Your item has been picked up by delivery partner.'
            ],
            completed: true,
            active: true
        },
        {
            id: '2',
            status: 'Shipped',
            date: 'Tue, 19th Aug',
            time: '25 - 11:46am',
            description: 'Your item has been shipped',
            details: [
                'Ekart Logistics - FMPP326193823',
                'Your item has arrived at a Flipkart Facility',
                'Your item has left a Flipkart Facility'
            ],
            location: 'NADIA → KOLKATA',
            completed: false,
            active: true
        },
        {
            id: '3',
            status: 'Out For Delivery',
            date: 'Wed, 20th Aug',
            time: '25 - 9:28am',
            description: 'Your item is out for delivery',
            completed: false,
            active: false
        },
        {
            id: '4',
            status: 'Delivered',
            date: 'Wed, 20th Aug',
            time: '25 - 5:28pm',
            description: 'Your item has been delivered',
            completed: false,
            active: false
        }
    ];

    const ORDER_FLOW = [
        { key: "CONFIRMED", label: "Confirmed", description: "Your order has been placed." },
        { key: "SHIPPED", label: "Shipped", description: "Your item has been shipped." },
        { key: "IN_TRANSIT", label: "In Transit", description: "Your item is on the way." },
        { key: "OFD", label: "Out For Delivery", description: "Your item is out for delivery." },
        { key: "DELIVERED", label: "Delivered", description: "Your item has been delivered." }
    ];


    function mapApiToTrackingData(apiResponse: any) {
        const activities = apiResponse?.data?.tracking_data?.shipment_track_activities || [];
        const lastActivity = activities.length > 0 ? activities[0] : null; // Shiprocket sends newest first
        const lastStatus = lastActivity?.["sr-status-label"]?.toUpperCase() || "CONFIRMED";

        return ORDER_FLOW.map((stage, idx) => {
            const isCompleted = ORDER_FLOW.findIndex(s => s.key === lastStatus) > idx;
            const isActive = stage.key === lastStatus;

            // find activity details matching this stage
            const matchingActivity = activities.find(
                (a: any) => a["sr-status-label"]?.toUpperCase() === stage.key
            );

            let date = "";
            let time = "";
            if (matchingActivity?.date) {
                const d = new Date(matchingActivity.date);
                date = d.toLocaleDateString("en-US", { weekday: "short", day: "2-digit", month: "short" });
                time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
            }

            return {
                id: String(idx + 1),
                status: stage.label,
                date,
                time,
                description: matchingActivity?.activity || stage.description,
                details: matchingActivity?.location ? [matchingActivity.location] : [],
                location: matchingActivity?.location || "",
                completed: isCompleted,
                active: isActive
            };
        });
    }


    // const [trackingData, setTrackingData] = useState<TrackingEvent[]>([]);

    const fetchTracking = async () => {
        try {
            const res = await get(`delivery/order-tracking/${productId}`);
            if (res?.data?.success) {
                const mappedData = mapApiToTrackingData(res);
                // setTrackingData(mappedData);
            }
        } catch (error: any) {
            console.log(error, "error")
        }
    }

    useEffect(() => {
        if (orderId && productId) {
            fetchTracking();
        }
    }, [orderId])




    const toggleExpanded = (stepId: string) => {
        const newExpanded = new Set(expandedSteps);
        if (newExpanded.has(stepId)) {
            newExpanded.delete(stepId);
        } else {
            newExpanded.add(stepId);
        }
        setExpandedSteps(newExpanded);
    };

    const getMainIcon = (status: string, completed: boolean, active: boolean) => {
        const iconClass = completed
            ? 'text-white'
            : active
                ? 'text-white'
                : 'text-gray-400';

        switch (status) {
            case 'Order Confirmed':
                return <Package className={`w-5 h-5 ${iconClass}`} />;
            case 'Shipped':
                return <Truck className={`w-5 h-5 ${iconClass}`} />;
            case 'Out For Delivery':
                return <MapPin className={`w-5 h-5 ${iconClass}`} />;
            case 'Delivered':
                return <CheckCircle className={`w-5 h-5 ${iconClass}`} />;
            default:
                return <Package className={`w-5 h-5 ${iconClass}`} />;
        }
    };


    // cancel order state and methods
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);


    const openCancelModal = () => {
        setIsCancelModalOpen(true);
    };

    const closeCancelModal = () => {
        setIsCancelModalOpen(false);
    };

    const openReturnOrderModal = () => {
        setIsReturnModalOpen(true);
    };

    const closeReturnOrderModal = () => {
        setIsReturnModalOpen(false);
    };

    return (
        <>
            <div className="!mx-auto w-full !space-y-2 !p-2">
                <h1 className="heading lg:!ml-0 !ml-2">Order Details</h1>

                <div className='flex flex-col gap-2 md:flex-row lg:flex-row !mx-auto w-full'>
                    <div className='w-[100%] md:w-[50%] lg:w-[50%]'>
                        <div className="common_bg_color rounded-tr-[35px]  rounded-tl-[35px] rounded-br-[15px] rounded-bl-[15px] lg:rounded-lg md:rounded-lg shadow-sm common_border !p-4 transform transition-all duration-300 hover:shadow-md">
                            <div className="flex flex-col gap-4">
                                <div className="productslider_box !w-[100%] md:!w-[20%] lg:!w-[25%] !mx-auto">
                                    <div className="">
                                        <Swiper
                                            modules={[Navigation, Pagination, Thumbs]}
                                            spaceBetween={10}
                                            navigation={true}
                                            pagination={{ clickable: true }}
                                            thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                                            className="main-swiper aspect-square"
                                        >
                                            {currentProduct?.item_metadata?.images.map((image: any, index: any) => (
                                                <SwiperSlide key={index}>
                                                    {/* <Image
                                                        src={image.src}
                                                        alt={image.name}

                                                    /> */}
                                                    <FallbackImage src={image.src} alt={image.name} defaultSrc={defaultImage} className="w-[100%] h-[100%] object-cover rounded-[25px]"
                                                        height={200}
                                                        width={200} />
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    </div>
                                </div>
                                <div className="!flex-1 !space-y-2">
                                    <div className="flex flex-col">
                                        <span className="font-bold  common_text_color">
                                            {currentProduct !== null && currentProduct?.item_metadata?.name}
                                        </span>
                                        <span className="font-bold ">
                                            {currentProduct !== null && currentProduct?.item_metadata?.desc}
                                        </span>
                                    </div>
                                    <div className="flex flex-col flex-wrap gap-1 text-sm ">
                                        <div className="flex flex-wrap gap-1 !my-2">
                                            {currentProduct !== null && currentProduct.item_metadata.attributes.map((attr: any, index: any) => {
                                                const isColorAttr = attr.name.trim().toLowerCase() === "colour";
                                                return (
                                                    <span
                                                        key={index}
                                                        className="inline-flex items-center !px-2 !py-0.5 text-[12px] font-medium common_bg_color common_border rounded"
                                                    >
                                                        {isColorAttr ? (
                                                            <>
                                                                {attr.name}:
                                                                {attr.values.map((color: any, i: any) => (
                                                                    <span
                                                                        key={i}
                                                                        className="inline-block w-3 h-3 rounded-full !ml-1"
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
                                        {/* <span>{`Seller: ${currentProduct?.seller?.sellerProfile?.business_name}`}</span> */}
                                    </div>
                                    <div className="flex gap-2 justify-between items-center">
                                        <span className='cardhead !mb-0'>{`₹${currentProduct?.item_metadata?.mrp}`}</span>
                                        <span>{`Qty: ${currentProduct?.item_quantity}`}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Other Items */}
                        {
                            otherProducts !== null && otherProducts?.length > 0 && (
                                <>
                                    <div className="common_bg_color rounded-lg shadow-sm common_border !p-6 !mt-2">
                                        <span className="font-bold common_text_color">{`Other items in this order`}</span>
                                        {
                                            otherProducts !== null && otherProducts?.length > 0 && otherProducts?.map((item: any, index: any) => (
                                                <div className="flex items-center gap-4 !px-3.5 !py-2 !mt-2 rounded-lg common_bg_color transition-colors duration-200 cursor-pointer group common_border " key={item?.id}
                                                    onClick={() => router?.push(`/orders/${orderDetails?.id}?pid=${item?.id}`)}
                                                >
                                                    <div className="w-16 h-16 common_bg_color rounded-lg overflow-hidden flex-shrink-0 transform transition-transform duration-300 group-hover:scale-105 self-start !mt-1.5">
                                                        {/* <img src={item?.item_metadata?.images[0]?.src} alt="Blue Polo T-Shirt" className="w-full h-full object-cover" /> */}
                                                        <FallbackImage
                                                            src={item?.item_metadata?.images.find((img: any) => img.main_image)?.src || item?.item_metadata?.images[0]?.src}
                                                            alt={item?.item_metadata?.name}
                                                            className="w-full h-full object-cover"
                                                            width={400} height={400}
                                                            defaultSrc={defaultImage}
                                                        />

                                                    </div>
                                                    <div className="flex-1">
                                                        <div className='flex flex-col'>
                                                            <span className="font-bold text-sm common_text_color">{item !== null && item?.item_metadata?.name}</span>
                                                            <span className="font-bold text-sm ">{item !== null && item?.item_metadata?.desc}</span>
                                                        </div>
                                                        <div className="flex flex-col flex-wrap gap-1 text-sm ">
                                                            <div className="flex flex-wrap gap-1 !my-2">
                                                                {item !== null && item.item_metadata.attributes.map((attr: any, index: any) => {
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
                                                                                            className="inline-block w-3 h-3 rounded-full !ml-1"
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
                                                        <div className="flex gap-2 items-center justify-between">
                                                            <span className='cardhead !mb-0'>{`₹${item?.item_metadata?.mrp}`}</span>
                                                            <span>{`Qty: ${item?.item_quantity}`}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </>
                            )
                        }
                        <div className="common_bg_color rounded-lg shadow-sm common_border !p-6 !mt-2">
                            <button
                                // onClick={() => toggleSection("priceDetails")}
                                className="w-full flex items-center justify-between text-left group"
                            >
                                <p className="font-bold common_text_color">Delivery Details</p>
                            </button>

                            <div
                                className={`!mt-4 !space-y-3 transition-all duration-300 `}
                            >
                                <div className="flex justify-between text-sm">
                                    <span className="">Order ID</span>
                                    <span className="">{`${orderDetails?.order_id || currentProduct?.id}`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">{`Delivery`}</span>
                                    <span className="">{`Shiprocket`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">Payment Method</span>
                                    <span className="">{`Razorpay`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">Transaction ID</span>
                                    <span className="">{orderDetails?.rzp_transaction_id}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">Date</span>
                                    <span className="">{formatDate(orderDetails?.order_date)}</span>
                                </div>
                            </div>
                        </div>
                    </div>


                    <div className='w-[100%] md:w-[50%] lg:w-[50%] flex flex-col gap-2'>


                        {/* coriour details */}
                        <div className="flex items-center justify-center">
                            <div className=" w-full">
                                <div className="common_bg_color rounded-2xl shadow-xl common_border  overflow-hidden">

                                    <div className="!px-3 !py-3">
                                        <p className="text-2xl font-bold common_text_color !mb-2">Order Tracking</p>
                                        <p className="">Track your delivery in real-time</p>
                                    </div>
                                    <div className='!p-2'>
                                        <OrderTracking orderDate={orderDetails?.order_date} orderItem={currentProduct} />
                                    </div>

                                    {/* <div className="p-8">
                                        <div className="relative">

                                            <div className="absolute left-6 top-6 bottom-6 w-1  rounded-full"></div>

                                            {trackingData.map((event, index) => {
                                                const isCompleted = event.completed;
                                                const isActive = event.active;
                                                const nextEventCompleted = index < trackingData.length - 1 ? trackingData[index + 1].completed : false;

                                                return (
                                                    <div key={event.id} className="relative flex items-star last:mb-0 !p-4 ">
                                                        <div className="relative z-20 flex-shrink-0 ">
                                                            {index < trackingData.length - 1 && (
                                                                <div
                                                                    className={`absolute top-[40px] left-[19px] translate-x-[50%]  w-1 transition-all duration-700 ease-in-out rounded-full ${isCompleted
                                                                        ? 'bg-gradient-to-b from-green-700 to-green-700 h-20'
                                                                        : isActive
                                                                            ? 'bg-gradient-to-b from-blue-700 to-blue-700 h-[30px]'
                                                                            : `${theme === "dark" ? "common_bg_color" : "bg-gray-200"} h-20`
                                                                        }`}
                                                                    style={{
                                                                        zIndex: 15
                                                                    }}
                                                                />
                                                            )}
                                                            {index < trackingData.length - 1 && (
                                                                <div
                                                                    className={`absolute top-[40px] left-[19px] translate-x-[50%] w-1 transition-all duration-700 ease-in-out rounded-full ${isCompleted
                                                                        ? 'bg-gradient-to-b from-green-700 to-green-700 h-20'
                                                                        : isActive
                                                                            ? `${theme === "dark" ? "common_bg_color" : "bg-gray-200"} h-20`
                                                                            : `${theme === "dark" ? "common_bg_color" : "bg-gray-200"} h-20`
                                                                        }`}
                                                                    style={{
                                                                        zIndex: 10
                                                                    }}
                                                                />
                                                            )}
                                                            <div
                                                                className={`w-12 h-12 rounded-full flex items-center justify-center  transition-all duration-500 transform ${isCompleted
                                                                    ? 'bg-green-700 border-green-500 '
                                                                    : isActive
                                                                        ? 'bg-blue-700 '
                                                                        : `${theme === "dark" ? "common_bg_color" : "bg-gray-200"} `
                                                                    }`}
                                                            >
                                                                {getMainIcon(event.status, isCompleted, isActive)}
                                                            </div>
                                                        </div>


                                                        <div className="!ml-2 flex-1">
                                                            <div
                                                                className={`common_bg_color  rounded-xl !p-0 transition-all duration-300 cursor-pointer ${isCompleted
                                                                    ? 'border-green-200 hover:border-green-300 bg-green-50/30'
                                                                    : isActive
                                                                        ? 'border-blue-200 hover:border-blue-300 bg-blue-50/30'
                                                                        : 'border-gray-200 hover:border-gray-300'
                                                                    }`}
                                                                onClick={() => event.details && toggleExpanded(event.id)}
                                                            >

                                                                <div className="flex items-center justify-between flex-wrap !mb-0 !p-2">
                                                                    <div className="flex items-center space-x-3">
                                                                        <p className={`text-[15px] lg:text-lg flex items-center justify-center gap-2 font-semibold ${isCompleted ? 'text-green-700' : isActive ? 'text-blue-700' : 'text-gray-500'
                                                                            }`}>
                                                                            {event.status}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex items-center justify-end">
                                                                        <span className={`text-sm font-medium ${isCompleted ? '' : isActive ? 'text-blue-600' : 'text-gray-400'
                                                                            }`}>
                                                                            {event.date} {event.time}
                                                                        </span>
                                                                    </div>
                                                                </div>


                                                                <p className={`!mb-2 !px-3 common_text_color`}>
                                                                    {event.description}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div> */}
                                </div>
                            </div>
                        </div>



                        {/* Delivery Details */}
                        <div className="common_bg_color rounded-lg shadow-sm common_border !p-6">
                            <p className="font-bold !mb-4 common_text_color">Shipping Address</p>
                            <div className="!space-y-3">
                                <div className="flex items-center gap-3">
                                    {/* <UserIcon className="w-5 h-5 text-gray-600 flex-shrink-0" /> */}
                                    <div className="flex-1">
                                        <p className="text-sm flex items-center gap-1">
                                            <span className="font-medium  flex c capitalize common_text_color">
                                                {`${orderDetails?.order_details?.shipping?.metadata?.first_name} ${orderDetails?.order_details?.shipping?.metadata?.last_name} `}
                                            </span>
                                            <span className="font-medium  flex items-center gap-1">
                                                {orderDetails?.order_details?.shipping?.metadata?.mobile_no && `| ${orderDetails?.order_details?.shipping?.metadata?.mobile_no}`}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                                {/* Address */}
                                <div className="flex items-start gap-3">
                                    {/* <MapPinIcon className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" /> */}
                                    <div className="flex-1">
                                        {/* <span className="text-sm font-bold capitalize">
                                            {orderDetails?.order_details?.shipping?.metadata?.type}{" "}
                                        </span> */}
                                        <span className="text-sm">
                                            {`${orderDetails?.order_details?.shipping?.metadata?.address1}, ${orderDetails?.order_details?.shipping?.metadata?.landmark}, ${orderDetails?.order_details?.shipping?.metadata?.city}, ${orderDetails?.order_details?.shipping?.metadata?.state} - ${orderDetails?.order_details?.shipping?.metadata?.pincode}`}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>


                        {/* Delivery Details */}
                        {/* <div className="common_bg_color rounded-lg shadow-sm common_border !p-6">
                            <button
                                // onClick={() => toggleSection("priceDetails")}
                                className="w-full flex items-center justify-between text-left group"
                            >
                                <p className="font-bold common_text_color">Delivery Details</p>
                            </button>

                            <div
                                className={`!mt-4 !space-y-3 transition-all duration-300 `}
                            >
                                <div className="flex justify-between text-sm">
                                    <span className="">Order ID</span>
                                    <span className="">{`${orderDetails?.order_id || currentProduct?.id}`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">{`Delivery`}</span>
                                    <span className="">{`Shiprocket`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">Payment Method</span>
                                    <span className="">{`Razorpay`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">Transaction ID</span>
                                    <span className="">{orderDetails?.rzp_transaction_id}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">Date</span>
                                    <span className="">{formatDate(orderDetails?.order_date)}</span>
                                </div>
                            </div>
                        </div> */}

                        {/* Price Details */}
                        <div className="common_bg_color rounded-lg shadow-sm common_border !p-6">
                            <button
                                // onClick={() => toggleSection("priceDetails")}
                                className="w-full flex items-center justify-between text-left group"
                            >
                                <p className="font-bold common_text_color">Price Details</p>
                            </button>

                            <div
                                className={`!mt-4 !space-y-3 transition-all duration-300 `}
                            >
                                <div className="flex justify-between text-sm">
                                    <span className="">List price</span>
                                    <span className="">{`₹${totalPriceAndShipping?.totalMRP?.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-green-600">{`Promo Code (${couponcode})`}</span>
                                    <span className="text-green-600">{`- ₹${discountedAmount?.toFixed(2)}`}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="">Shipping Charges</span>
                                    <span className="">{`₹${totalPriceAndShipping?.totalShipping?.toFixed(2)}`}</span>
                                </div>
                                <div className="border-t common_border_color !pt-3">
                                    <div className="flex justify-between font-bold">
                                        <span className="">Total Amount</span>
                                        <span className="">{`₹${finalAmount?.toFixed(2)}`}</span>
                                    </div>
                                </div>
                                {/* <div className="text-sm text-gray-600">• UPI: ₹347.0</div> */}
                            </div>
                        </div>
                    </div>
                </div>

                {(currentProduct?.order_status?.id === "1" || currentProduct?.order_status?.id === "2" || currentProduct?.order_status?.id === "9") &&
                    <div className="flex justify-end lg:justify-end items-center">
                        <button className="common_btn2 !px-[40px] !py-[7px] !my-[20px]" onClick={openCancelModal}>
                            Cancel order
                        </button>
                    </div>
                }
                {(currentProduct?.order_status?.title === "delivered") &&
                    <div className="flex justify-end lg:justify-end items-center">
                        <button className="common_btn2 !px-[40px] !py-[7px] !my-[20px]" onClick={openReturnOrderModal}>
                            Return order
                        </button>
                    </div>
                }
            </div >



            <CommonModal open={isCancelModalOpen} onClose={closeCancelModal} title="Cancel Order" className='!w-[97%] lg:!w-[100%] !max-w-[550px]'>
                <div className='rounded-md common_border !p-2 flex items-center gap-2 common_bg_color'>
                    <div className=' !w-[70px] !h-[70px]'>
                        <Swiper
                            // modules={[Navigation, Pagination, Thumbs]}
                            spaceBetween={10}
                            // navigation={true}
                            pagination={{ clickable: true }}
                            thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                            className="main-swiper aspect-square"
                        >
                            {currentProduct?.item_metadata?.images.map((image: any, index: any) => (
                                <SwiperSlide key={index}
                                >
                                    {/* <Image
                                        src={image.src}
                                        alt={image.name}
                                        className="!w-[70px] !h-[70px] object-cover rounded-[5px]"
                                        height={2070}
                                        width={2070}
                                    /> */}
                                    <FallbackImage
                                        src={image.src}
                                        alt={image.name}
                                        defaultSrc={defaultImage}
                                        className="!w-[70px] !h-[70px] object-cover rounded-[5px]"
                                        height={2070}
                                        width={2070}
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold  common_text_color">
                            {currentProduct !== null && currentProduct?.item_metadata?.name}
                        </span>
                        <span className="font-bold ">
                            {currentProduct !== null && currentProduct?.item_metadata?.desc}
                        </span>
                        <span className="font-bold ">
                            <i className="fa-solid fa-indian-rupee-sign text-[14px]"></i> {`${currentProduct !== null && currentProduct?.item_metadata?.mrp}`}
                        </span>
                    </div>
                </div>
                <div className="flex flex-col !my-2">
                    <span className="common_text_color">{`You are about to cancel this order. Are you sure you want to cancel this order?`}</span>
                    <span className="">*{`Shipping fee ₹${currentProduct?.item_metadata?.shipping} will not be refunded.`}</span>
                </div>
                <div className="flex items-center justify-end gap-3">
                    <button className="common_btn2_active" onClick={closeCancelModal}>Close</button>
                    <button className="common_btn2 !py-[1px]" onClick={() => router?.push(`/orders/cancel-order/${orderId}?pid=${productId}`)}>Cancel</button>
                </div>
            </CommonModal>
            <CommonModal open={isReturnModalOpen} onClose={closeReturnOrderModal} title="Return Order" className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div className='rounded-md common_border !p-2 flex items-center gap-2 common_bg_color'>
                    <div className=' !w-[70px] !h-[70px]'>
                        <Swiper
                            // modules={[Navigation, Pagination, Thumbs]}
                            spaceBetween={10}
                            // navigation={true}
                            pagination={{ clickable: true }}
                            thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                            className="main-swiper aspect-square"
                        >
                            {currentProduct?.item_metadata?.images.map((image: any, index: any) => (
                                <SwiperSlide key={index}
                                >
                                    {/* <Image
                                        src={image.src}
                                        alt={image.name}
                                        className="!w-[70px] !h-[70px] object-cover rounded-[5px]"
                                        height={2070}
                                        width={2070}
                                    /> */}
                                    <FallbackImage
                                        src={image.src}
                                        alt={image.name}
                                        defaultSrc={defaultImage}
                                        className="!w-[70px] !h-[70px] object-cover rounded-[5px]"
                                        height={2070}
                                        width={2070}
                                    />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                    <div className="flex flex-col">
                        <span className="font-bold  common_text_color">
                            {currentProduct !== null && currentProduct?.item_metadata?.name}
                        </span>
                        <span className="font-bold ">
                            {currentProduct !== null && currentProduct?.item_metadata?.desc}
                        </span>
                        <span className="font-bold ">
                            <i className="fa-solid fa-indian-rupee-sign text-[14px]"></i> {`${currentProduct !== null && currentProduct?.item_metadata?.mrp}`}
                        </span>
                    </div>
                </div>
                <div className="flex flex-col !my-2">
                    <span className="common_text_color">{`You are about to return this order. Are you sure you want to return this order?`}</span>
                    <span className="">*{`Shipping fee ₹${currentProduct?.item_metadata?.shipping} will not be refunded.`}</span>
                </div>
                <div className="flex items-center justify-end gap-3">
                    <button className="common_btn2_active" onClick={closeReturnOrderModal}>Close</button>
                    <button className="common_btn2 !py-[2px]" onClick={() => router?.push(`/orders/return-order/${orderId}?pid=${productId}`)}>Return</button>
                </div>
            </CommonModal>
        </>
    )
}

export default OrderDetailsPage




// Static fallback tracking data
const staticTracking = [
    {
        date: "2022-07-19 11:37:00",
        status: "DLVD",
        activity: "Delivered",
        location: "MADANPALLI, Madanapalli, ANDHRA PRADESH",
        "sr-status": "7",
        "sr-status-label": "DELIVERED",
    },
    {
        date: "2022-07-19 08:57:00",
        status: "OFD",
        activity: "Out for Delivery",
        location: "MADANPALLI, Madanapalli, ANDHRA PRADESH",
        "sr-status": "17",
        "sr-status-label": "OUT FOR DELIVERY",
    },
    {
        date: "2022-07-18 20:28:00",
        status: "PKD",
        activity: "Picked",
        location: "BANGALORE, KARNATAKA",
        "sr-status": "6",
        "sr-status-label": "SHIPPED",
    },
];

const OrderTracking: React.FC<{ orderItem: any; orderDate: string }> = ({
    orderItem,
    orderDate,
}) => {
    const [trackings, setTrackings] = useState<any[]>([]);
    const orderStatusId = Number(orderItem?.order_status?.id);

    useEffect(() => {
        getTrackings();
    }, [orderItem?.id]);

    // const fetchTracking = async () => {
    //     try {
    //         const res = await get(`delivery/order-tracking/${productId}`);
    //             // setTrackingData(mappedData);
    //         }
    //     } catch (error: any) {
    //         console.log(error, "error")
    //     }
    // }


    const getTrackings = async () => {
        try {
            if (orderItem?.id !== null && orderItem?.id !== undefined) {
                const trackingsResponse = await get(`delivery/order-tracking/${orderItem?.id}`);
                if (trackingsResponse?.data) {
                    setTrackings(
                        trackingsResponse?.data?.data?.tracking_data?.shipment_track_activities?.reverse() ||
                        // staticTracking?.reverse()
                        []
                    );
                }
            }
        } catch (error: any) {
            return
        }
    };

    console.log(orderItem, "orderItemdfdfsdf")

    const { progressSteps, activeStep } = useMemo(() => {
        const steps: { title: string; date: string; description: string }[] = [
            { title: 'Order Placed', date: formatSmartDateTime(orderDate), description: 'Order has been placed' },
        ];

        const statusId = String(orderItem?.order_status?.id);
        const updatedAt = orderItem?.updated_at;

        // Terminal states first 
        if (statusId === '6') {
            steps.push({ title: 'Order Cancelled', date: formatSmartDateTime(updatedAt), description: 'Order has been cancelled' });
            return { progressSteps: steps, activeStep: steps.length - 1 };
        }
        if (statusId === '8') {
            steps.push({ title: 'Refunded', date: formatSmartDateTime(updatedAt), description: 'Order has been refunded' });
            return { progressSteps: steps, activeStep: steps.length - 1 };
        }
        if (statusId === '10') {
            steps.push({ title: 'Returned', date: formatSmartDateTime(updatedAt), description: 'Order has been returned' });
            return { progressSteps: steps, activeStep: steps.length - 1 };
        }

        // Confirmed (show once we have an order update or tracking at all) 
        console.log(updatedAt);

        const isConfirmed = statusId === '3';
        if (isConfirmed) {
            steps.push({
                title: 'Confirmed',
                date: updatedAt ? formatSmartDateTime(updatedAt) : '',
                description: updatedAt ? 'Order has been confirmed' : 'Awaiting confirmation',
            });
        } else if (statusId === '2') {
            // processing but no finer-grained signals yet – still show pipeline ahead 
            steps.push({ title: 'Confirmed', date: '', description: 'Order yet to be confirmed' });
        }

        // Pull first occurrence times from tracking (ensure array exists) 
        const shippedAt = trackings?.find((t: any) => t?.['sr-status'] === '6')?.date;
        const ofdAt = trackings?.find((t: any) => t?.['sr-status'] === '17')?.date;
        const deliveredAt = trackings?.find((t: any) => t?.['sr-status'] === '7')?.date;

        // Always show these three steps, even if pending 
        steps.push({
            title: 'Shipped',
            date: shippedAt ? shiprocketFormatDate(shippedAt) : '',
            description: shippedAt ? 'Order has been shipped' : 'Order yet to be shipped',
        });

        steps.push({
            title: 'Out for Delivery',
            date: ofdAt ? shiprocketFormatDate(ofdAt) : '',
            description: ofdAt ? 'Order is out for delivery' : 'Order yet to be out for delivery',
        });

        steps.push({
            title: 'Delivered',
            date: deliveredAt ? shiprocketFormatDate(deliveredAt) : '',
            description: deliveredAt ? 'Order has been delivered' : 'Order yet to be delivered',
        });

        // If platform status says delivered (5), ensure delivered is marked even if tracking missed it 
        if (statusId === '5' && !deliveredAt) {
            // override last step to show delivered date from order 
            const lastIdx = steps.length - 1;
            steps[lastIdx] = {
                title: 'Delivered',
                date: formatSmartDateTime(updatedAt),
                description: 'Order has been delivered',
            };
        }

        // Decide which step is active (last achieved) 
        let active = 0; // "Order Placed" 
        if (isConfirmed) active = steps.findIndex(s => s.title === 'Confirmed');
        if (shippedAt) active = steps.findIndex(s => s.title === 'Shipped');
        if (ofdAt) active = steps.findIndex(s => s.title === 'Out for Delivery');
        if (deliveredAt || statusId === '5') {
            active = steps.findIndex(s => s.title === 'Delivered');
        }

        return { progressSteps: steps, activeStep: active };
    }, [orderItem?.order_status?.id, orderItem?.updated_at, orderDate, trackings]);

    return (
        <div className="!p-5 common_bg_color rounded-md">
            {progressSteps.map((step, index) => (
                <div
                    key={`${step.title}-${index}`}
                    className={`flex items-start gap-3 relative !pb-7 ${index === progressSteps.length - 1 ? "!pb-0" : ""
                        }`}
                >
                    {/* Step Circle */}
                    <div
                        className={`w-7 h-7 flex items-center justify-center rounded-full border-2 text-white ${index <= activeStep
                            ? "bg-green-700 border-green-700"
                            : " bg-gray-200 border-gray-200"
                            }`}
                    >
                        {index <= activeStep && "✔"}
                    </div>

                    {/* Connector line */}
                    {index < progressSteps.length - 1 && (
                        <div
                            className={`absolute left-[13px] top-[28px] w-0.5 h-full ${index < activeStep ? "bg-green-700" : "bg-gray-200"
                                }`}
                        />
                    )}

                    {/* Step Data */}
                    <div>
                        <div className="flex gap-2 items-center">
                            <span className="font-semibold common_text_color">{step.title}</span>
                            {step.date && (
                                <span className="text-sm ">, {step.date}</span>
                            )}
                        </div>
                        {step.description && (
                            <p className="text-sm italic ">{step.description}</p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};