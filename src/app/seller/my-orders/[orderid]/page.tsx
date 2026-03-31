'use client';
import { get, put } from '@/lib/api';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs, FreeMode } from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import Image from 'next/image';
import { formatDate } from '@/lib/common';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import defaultImage from "../../../../assets/images/default_product_image.png"
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';

const SellerorderDetailsPage = () => {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const productId = searchParams?.get("pid");
    const orderId = params?.orderid;

    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [orderDetails, setOrderDetails] = useState<any>(null);
    const [currentProduct, setCurrentProduct] = useState<any>(null);
    const [totalPriceAndShipping, setTotalPriceAndShipping] = useState<any>(null);
    const [discountedAmount, setDiscountedAmount] = useState<any>(null);
    const [finalAmount, setFinalAmount] = useState<any>(null);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);


    const openCancelModal = () => {
        setIsCancelModalOpen(true);
    };

    const closeCancelModal = () => {
        setIsCancelModalOpen(false);
    };


    const getOrderDetailsById = async () => {
        try {
            const res = await get(`/orders/seller/${productId}`);
            if (res?.data?.success) {
                setOrderDetails(res?.data?.data?.[0]);
                const productDetails = res?.data?.data?.[0]
                console.log(productDetails, 'productDetails')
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
                const finalAmount = ((totals.totalMRP - discountAmount) + totals.totalShipping);
                setFinalAmount(finalAmount);
                setDiscountedAmount(parseFloat(productDetails?.order_details?.discount_amount));
                setTotalPriceAndShipping(totals);
            }
        } catch (error: any) {
            console.log(error, "error")
        }
    }

    console.log(`${orderDetails?.order_details?.shipping?.metadata?.first_name} ${orderDetails?.order_details?.shipping?.metadata?.last_name}`, "khfgsdfhgfghfsdfghsdf")
    console.log(orderDetails, "orderDetails")

    useEffect(() => {
        if (orderId && productId) {
            getOrderDetailsById();
        }
    }, [orderId, productId]);


    const [isReturnConfirmModalOpen, setIsReturnConfirmModalOpen] = useState(false);
    const [isReturnProcessing, setIsReturnProcessing] = useState(false)
    const openReturnConfirmModal = () => {
        setIsReturnConfirmModalOpen(true);
    };

    const closeReturnConfirmModal = () => {
        setIsReturnConfirmModalOpen(false);
    };

    const handleConfirmReturn = async () => {
        setIsReturnProcessing(true);
        try {
            const res = await put(`/orders/seller/return/${productId}`);
            if (res?.data?.success) {
                _SUCCESS(res?.data?.message);
                closeReturnConfirmModal();
                setIsReturnProcessing(false);
                router.push("/seller/my-orders");
            }
        } catch (error: any) {
            console.log(error, "error")
            _ERROR(error?.response?.data?.message)
            setIsReturnProcessing(false);
        } finally {
            setIsReturnProcessing(false);
        }
    };

    return (
        <>
            <div className="!mx-auto w-full !space-y-2 !px-2">
                {/* Product Information */}
                <h1 className="heading">Order Details</h1>

                <div className='flex flex-col gap-2 md:flex-row lg:flex-row !mx-auto w-full'>
                    <div className='w-[100%] md:w-[50%] lg:w-[50%]'>
                        <div className="common_bg_color rounded-tr-[35px]  rounded-tl-[35px] rounded-br-[15px] rounded-bl-[15px] lg:rounded-lg md:rounded-lg shadow-sm common_border !p-4 transform transition-all duration-300 hover:shadow-md">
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
                                                    {/* <Image
                                                        src={image.src}
                                                        alt={image.name}
                                                        className="w-full h-full object-cover rounded-[25px]"
                                                        height={1350}
                                                        width={1080}
                                                    /> */}
                                                    <FallbackImage src={image.src}
                                                        alt={image.name}
                                                        className="w-full h-full object-cover rounded-[25px]"
                                                        height={1350}
                                                        width={1080} defaultSrc={defaultImage} />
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
                    </div>



                    <div className='w-[100%] md:w-[50%] lg:w-[50%] flex flex-col gap-2'>
                        {/* Delivery Details */}
                        <div className="common_bg_color rounded-lg shadow-sm common_border !p-6">
                            <p className="font-bold !mb-4 common_text_color">Shipping Address</p>
                            <div className="!space-y-3">
                                <div className="flex items-center gap-3">
                                    {/* <UserIcon className="w-5 h-5 text-gray-600 flex-shrink-0" /> */}
                                    <div className="flex-1">
                                        <p className="text-sm flex items-center gap-4">
                                            <span className="font-medium  flex gap-1 capitalize common_text_color">
                                                {`${orderDetails?.order_details?.shipping?.metadata?.first_name} ${orderDetails?.order_details?.shipping?.metadata?.last_name}`}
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
                        {/* <div className="common_bg_color rounded-lg shadow-sm common_border !p-6">
                            <button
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
                                    <span className="text-green-600">{`Promo Code (202420)`}</span>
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
                            </div>
                        </div> */}
                        {
                            (currentProduct?.order_status?.id === "1" || currentProduct?.order_status?.id === "2" || currentProduct?.order_status?.id === "9") &&
                            <div className="flex justify-end lg:justify-end items-center gap-3">
                                <button className="common_btn2_active !px-[40px] !py-[7px] !my-[20px]" onClick={openCancelModal}>
                                    Cancel order
                                </button>
                                <button className="common_btn2 !px-[40px] !py-[7px] !my-[20px]" onClick={() => router.push(`/seller/my-orders/process-order/${orderId}?pid=${productId}`)}>
                                    Process order
                                </button>
                            </div>
                        }
                        {
                            currentProduct?.order_status?.id === "11" &&
                            <div className="flex justify-end lg:justify-end items-center gap-3">
                                <button className="common_btn2 !px-[40px] !py-[7px] !my-[20px]" onClick={openReturnConfirmModal}>
                                    Confirm Return
                                </button>
                            </div>
                        }
                    </div>
                </div>


            </div >



            <CommonModal open={isCancelModalOpen} onClose={closeCancelModal} title="Cancel Order" className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div className='rounded-md common_border !p-2 flex flex-col lg:flex-row md:flex-row sm:flex-row items-center gap-2 common_bg_color'>
                    <div className=' lg:!w-[150px] lg:!h-[150px] !w-[150px] !h-[150px] md:!w-[150px] md:!h-[150px] sm:!w-[150px] sm:!h-[150px]'>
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
                                    <FallbackImage src={image.src} alt={image.name} defaultSrc={defaultImage} height={400} width={400} />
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
                <p className="!my-4 ">Are you sure you want to cancel this order?</p>
                <div className="flex items-center justify-end gap-3">
                    <button className="common_btn2_active" onClick={closeCancelModal}>Close</button>
                    <button className="common_btn2 !py-[2px]" onClick={() => router?.push(`/seller/my-orders/cancel-order/${orderId}?pid=${productId}`)}>Cancel</button>
                </div>
            </CommonModal>



            {/* Return confirm Modal */}
            <CommonModal open={isReturnConfirmModalOpen} onClose={closeReturnConfirmModal} title="Accept return" className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <p>Are you sure you want to accept this return order?</p>
                <div className='flex justify-end gap-2'>
                    <button className='common_btn2_active' onClick={closeReturnConfirmModal}>Cancel</button>
                    <button className='common_btn2 !py-[2px]'
                        onClick={() => isReturnProcessing ? "" : handleConfirmReturn()}>
                        {isReturnProcessing ? "Processing..." : "Confirm"}
                    </button>
                </div>
            </CommonModal>
        </>
    )
}

export default SellerorderDetailsPage