'use client';
import { formatDate } from '@/lib/common';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs, FreeMode } from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import Image from 'next/image';
import { get, post } from '@/lib/api';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';

const CancelOrder = () => {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const productId = searchParams?.get("pid");
    const orderId = params?.cancelorder;

    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [currentProduct, setCurrentProduct] = useState<any>(null);
    const [orderDetails, setOrderDetails] = useState<any>(null);
    const [totalPriceAndShipping, setTotalPriceAndShipping] = useState<any>(null);
    const [discountedAmount, setDiscountedAmount] = useState<any>(null);
    const [finalAmount, setFinalAmount] = useState<any>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelReasonError, setCancelReasonError] = useState('');
    const [isLoading, setIsLoading] = useState(false)
    const [couponcode, setCouponcode] = useState<any>(null);


    const getOrderDetailsById = async () => {
        try {
            const res = await get(`/customer/order/${orderId}`);
            if (res?.data?.success) {
                setOrderDetails(res?.data?.data);
                const productDetails = res?.data?.data
                const currentProduct = productDetails?.order_items?.filter((product: any) => product?.id === productId)[0];
                setCurrentProduct(currentProduct);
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
                const finalAmount = ((totals.totalMRP - discountAmount) + totals.totalShipping);
                setFinalAmount(finalAmount);
                setCouponcode(productDetails?.order_details?.coupon_metadata?.code)
                setDiscountedAmount(parseFloat(productDetails?.order_details?.discount_amount));
                setTotalPriceAndShipping(totals);
                // console.log(res?.data?.data, "order details");
                // console.log(currentProduct, "order details2");
            }
        } catch (error: any) {
            console.log(error, "error")
        }
    };

    useEffect(() => {
        if (orderId && productId) {
            getOrderDetailsById();
        }
    }, [orderId, productId]);

    const handleCancelOrder = async () => {
        if (!cancelReason || cancelReason?.trim() === '') {
            setCancelReasonError("Please enter your reason")
            return
        }
        setIsLoading(true);
        try {
            const res = await post(`/customer/cancel-order/${productId}`, {
                "note": cancelReason
            });
            if (res?.data?.success) {
                _SUCCESS("Order cancelled successfully.");
                router.push("/orders");
                setIsLoading(false);
            }
        } catch (error: any) {
            console.log(error, "error");
            setIsLoading(false);
            _ERROR("Failed to cancel order. Please try again later.");
        }
    }


    return (
        <>
            <div className="!mx-auto w-full !space-y-2 !px-2">
                {/* Product Information */}

                <div>
                    <p className='heading !ml-2 lg:!ml-0'>Cancel order</p>
                </div>

                <div className='flex flex-col gap-2 md:flex-row lg:flex-row !mx-auto w-full'>
                    <div className='w-[100%] md:w-[50%] lg:w-[50%]'>
                        <div className="common_bg_color rounded-tr-[35px]  rounded-tl-[35px] rounded-br-[35px] rounded-bl-[35px] lg:rounded-lg md:rounded-lg shadow-sm common_border !p-4 transform transition-all duration-300 hover:shadow-md">
                            <div className="flex flex-col gap-4">
                                <div className="productslider_box !w-[100%] md:!w-[100%] lg:!w-[55%] !mx-auto">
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
                                                    <Image
                                                        src={image.src}
                                                        alt={image.name}
                                                        className="w-full h-full object-cover rounded-[25px]"
                                                        height={1350}
                                                        width={1080}
                                                    />
                                                    {/* <FallbackImage src={image.src} alt={image.name} defaultSrc={defaultImage} /> */}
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
                                        <span>{`Seller: ${currentProduct?.seller?.sellerProfile?.business_name}`}</span>
                                    </div>
                                    <div className="flex gap-2 justify-between items-center">
                                        <span className='cardhead !mb-0'>{`₹${currentProduct?.item_metadata?.mrp}`}</span>
                                        <span>{`Qty: ${currentProduct?.item_quantity}`}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className='common_bg_color !mt-5 !px-5 !pb-3 !pt-6 rounded-[25px] !mb-5'>
                            <CommonTextarea
                                label='Cancellation Reason'
                                name='cancellation_reason'
                                value={cancelReason}
                                onChange={(e) => { setCancelReason(e.target.value); setCancelReasonError('') }}
                                requiredField={true}
                                error={cancelReasonError !== ""}
                                errorMessage={cancelReasonError}
                            />

                            <div className='flex justify-end gap-2'>
                                <button className="common_btn2 !px-[45px] !py-2 relative" onClick={handleCancelOrder} disabled={isLoading}>
                                    {/* Cancel order */}
                                    {isLoading ? "Canceling..." : "Cancel Order"}
                                </button>
                            </div>
                        </div>
                    </div>



                    <div className='w-[100%] md:w-[50%] lg:w-[50%] md:flex md:flex-col gap-2 hidden'>
                        {/* Delivery Details */}
                        <div className="common_bg_color rounded-lg shadow-sm common_border !p-6">
                            <p className="font-bold !mb-4 common_text_color">Shipping Address</p>
                            <div className="!space-y-3">
                                <div className="flex items-center gap-3">
                                    {/* <UserIcon className="w-5 h-5 text-gray-600 flex-shrink-0" /> */}
                                    <div className="flex-1">
                                        <p className="text-sm flex items-center gap-1">
                                            <span className="font-medium  flex gap-1 capitalize common_text_color">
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
                        <div className="common_bg_color rounded-lg shadow-sm common_border !p-6">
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

                {/* <div className="flex justify-end lg:justify-end items-center">
                    <button className="common_btn2 !px-[40px] !py-[7px] !my-[20px]" onClick={openCancelModal}>
                        Cancel order
                    </button>
                </div> */}
            </div>
        </>
    )
}

export default CancelOrder