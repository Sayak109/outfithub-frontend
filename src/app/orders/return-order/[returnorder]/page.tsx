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
import { Plus, X } from 'lucide-react';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import defaultImage from '../../../../assets/images/default_product_image.png';

const CancelOrder = () => {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const productId = searchParams?.get("pid");
    const orderId = params?.returnorder;

    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [currentProduct, setCurrentProduct] = useState<any>(null);
    const [orderDetails, setOrderDetails] = useState<any>(null);
    const [totalPriceAndShipping, setTotalPriceAndShipping] = useState<any>(null);
    const [discountedAmount, setDiscountedAmount] = useState<any>(null);
    const [finalAmount, setFinalAmount] = useState<any>(null);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelReasonError, setCancelReasonError] = useState('');
    const [isLoading, setIsLoading] = useState(false)
    const [galleryImageUploadImageError, setGalleryImageUploadImageError] = useState('');
    const [galleryImages, setGalleryImages] = useState<any>([]);
    const [additionalImagePreviews, setAdditionalImagePreviews] = useState<string[]>([]);
    const [formData, setFormData] = useState<any>({
        note: '',
        images: []
    });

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
                setDiscountedAmount(parseFloat(productDetails?.order_details?.discount_amount));
                setTotalPriceAndShipping(totals);
                // console.log(res?.data?.data, "order details");
                // console.log(currentProduct, "order details2");
            }
        } catch (error: any) {
            console.log(error, "error")
        }
    };


    console.log("formData", formData);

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
        const formData = new FormData();
        formData.append("note", cancelReason);

        galleryImages.forEach((file: File, index: number) => {
            console.log(file, "galleryImagessfserfwerwerw")
            formData.append("images", file);
        });
        setIsLoading(true);
        // return
        try {
            const res = await post(`/customer/return-order/${productId}`, formData);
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


    const [isCropperOpen2, setIsCropperOpen2] = useState(false);
    const [currentImageToCrop2, setCurrentImageToCrop2] = useState<string>('');
    const [pendingFile2, setPendingFile2] = useState<File | null>(null);

    const handleCropperClose2 = () => {
        setIsCropperOpen2(false);
        setCurrentImageToCrop2('');
        setPendingFile2(null);
    };


    const handleMultipleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile2) return;

        if (galleryImages.length >= 5) {
            setGalleryImageUploadImageError("Maximum 5 product images are allowed.");
            return;
        }

        const croppedFile = new File([croppedImageBlob], pendingFile2.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });

        const newGalleryImages = [...galleryImages, croppedFile];

        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            const newPreviews = [...additionalImagePreviews, previewUrl];

            setGalleryImages(newGalleryImages);
            setAdditionalImagePreviews(newPreviews);

            // 🔄 Sync with parent if needed
            // handleGetGalleryImages?.(newGalleryImages, newPreviews);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile2(null);
        setCurrentImageToCrop2('');
        setIsCropperOpen2(false);
    };


    // const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     setGalleryImageUploadImageError("");

    //     const files = Array.from(e.target.files || []);
    //     const imageFiles = files.filter(file => file.type.startsWith("image/"));
    //     const reader = new FileReader();

    //     if (imageFiles.length === 0) {
    //         setGalleryImageUploadImageError("Please upload only image files.");
    //         return;
    //     }


    //     // const totalImagesAfterUpload = (galleryImages?.length || 0) + imageFiles.length;
    //     // if (galleryImages?.length >= 5) {
    //     //     setGalleryImageUploadImageError("Maximum 5 product images are allowed.");
    //     //     return;
    //     // }

    //     // console.log(totalImagesAfterUpload, "totalImagesAfterUpload")


    //     setFormData((prev: any) => ({
    //         ...prev,
    //         images: [...prev.images, ...imageFiles]
    //     }));

    //     setGalleryImages((prev: any) => [...prev, ...imageFiles]);

    //     imageFiles.forEach(file => {
    //         const firstFile = file;
    //         reader.onload = (event) => {
    //             const imageUrl = event.target?.result as string;
    //             setCurrentImageToCrop2(imageUrl);
    //             setPendingFile2(firstFile);
    //             setIsCropperOpen2(true);
    //         };
    //         reader.readAsDataURL(firstFile);
    //     });
    // };


    const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGalleryImageUploadImageError("");

        const files = Array.from(e.target.files || []);
        const imageFiles = files.filter(file => file.type.startsWith("image/"));

        if (imageFiles.length === 0) {
            setGalleryImageUploadImageError("Please upload only image files.");
            return;
        }

        if (galleryImages.length >= 5) {
            setGalleryImageUploadImageError("Maximum 5 product images are allowed.");
            return;
        }

        // ✅ Open cropper for the first selected image
        const firstFile = imageFiles[0];
        const reader = new FileReader();
        reader.onload = (event) => {
            const imageUrl = event.target?.result as string;
            setCurrentImageToCrop2(imageUrl);
            setPendingFile2(firstFile);
            setIsCropperOpen2(true);
        };
        reader.readAsDataURL(firstFile);
    };


    const removeAdditionalImage = async (index: number) => {
        const newImages = galleryImages.filter((_: any, i: any) => i !== index);
        const DeleteImages = galleryImages.find((_: any, i: any) => i === index);
        const newPreviews = additionalImagePreviews.filter((_, i) => i !== index);
        setGalleryImages(newImages);
        setAdditionalImagePreviews(newPreviews)
    };


    return (
        <>
            <div className="!mx-auto w-full !space-y-2 !px-2">
                {/* Product Information */}

                <div>
                    <p className='heading !ml-3 lg:ml-0'>Return order</p>
                </div>

                <div className='flex flex-col gap-2 md:flex-row lg:flex-row !mx-auto w-full'>
                    <div className="flex flex-col md:flex-row w-full gap-4">
                        {/* Product Info */}
                        <div className='w-full md:w-1/2'>
                            <div className="common_bg_color rounded-[35px] lg:rounded-lg md:rounded-lg shadow-sm common_border !p-4 transform transition-all duration-300 hover:shadow-md">
                                <div className="flex flex-col gap-4">
                                    <div className="productslider_box !w-full md:!w-[20%] lg:!w-[25%] !mx-auto">
                                        <div>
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
                                                        <FallbackImage
                                                            src={image.src}
                                                            alt={image.name}
                                                            className="w-full h-full object-cover rounded-[25px]"
                                                            height={1350}
                                                            width={1080}
                                                            defaultSrc={defaultImage}
                                                        />
                                                    </SwiperSlide>
                                                ))}
                                            </Swiper>
                                        </div>
                                    </div>

                                    <div className="!flex-1 !space-y-2">
                                        <div className="flex flex-col">
                                            <span className="font-bold common_text_color">
                                                {currentProduct?.item_metadata?.name}
                                            </span>
                                            <span className="font-bold">
                                                {currentProduct?.item_metadata?.desc}
                                            </span>
                                        </div>

                                        <div className="flex flex-col flex-wrap gap-1 text-sm ">
                                            <div className="flex flex-wrap gap-1 !my-2">
                                                {currentProduct?.item_metadata.attributes.map((attr: any, index: any) => {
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
                        </div>

                        {/* Cancellation Form */}
                        <div className='w-full md:w-1/2'>
                            <div className='common_bg_color rounded-[35px] lg:rounded-lg md:rounded-lg shadow-sm common_border !p-4 transform transition-all duration-300 hover:shadow-md'>
                                <CommonTextarea
                                    label='Return Reason'
                                    name='return_reason'
                                    value={cancelReason}
                                    onChange={(e) => {
                                        setCancelReason(e.target.value);
                                        setCancelReasonError('');
                                    }}
                                    requiredField={true}
                                    error={cancelReasonError !== ""}
                                    errorMessage={cancelReasonError}
                                />
                                <div>
                                    <div>
                                        <label className="block text-sm font-medium !my-2">{`Upload Images (Max 5)`}</label>
                                        <div className="grid grid-cols-4 gap-2">
                                            <div className="relative">
                                                <div className={`aspect-square rounded-lg transition-colors flex items-center justify-center cursor-pointer common_border`}>
                                                    <Plus className="h-6 w-6 text-[#2B96D5]" />
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    multiple
                                                    onChange={handleAdditionalImageChange}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                                />
                                            </div>
                                            {additionalImagePreviews.map((preview, index) => (
                                                <div key={index} className="relative group common_border rounded-lg cursor-pointer">
                                                    <div className="aspect-square rounded-lg overflow-hidden">
                                                        <Image
                                                            src={preview}
                                                            alt={`Additional ${index + 1}`}
                                                            className="w-full h-full object-cover"
                                                            height={500}
                                                            width={500}
                                                        />
                                                    </div>
                                                    {
                                                        <button
                                                            onClick={() => removeAdditionalImage(index)}
                                                            className="absolute -top-1 -right-1 bg-[var(--sk-primary-color)] text-white rounded-full !p-[1px] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer "
                                                        >
                                                            <X className="!h-3 !w-3" />
                                                        </button>}
                                                </div>
                                            ))}
                                        </div>
                                        {galleryImageUploadImageError?.length > 0 && <p className="text-xs text-red-800 !mt-1 text-center">{galleryImageUploadImageError}</p>}
                                    </div>
                                </div>

                                <div className='flex justify-end gap-2 !py-3'>
                                    <button className="common_btn2 !px-[45px] !py-2 relative" onClick={handleCancelOrder} disabled={isLoading}>
                                        {isLoading ? "Processing..." : "Return Order"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            <CommonModal open={isCropperOpen2} onClose={handleCropperClose2} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen2}
                    imageUrl={currentImageToCrop2}
                    onClose={handleCropperClose2}
                    onCropComplete={handleMultipleCropComplete}
                    cropWidth={1080}
                    cropHeight={1350}
                    className='max-h-[75vh]'
                />
            </CommonModal>
        </>
    )
}

export default CancelOrder







