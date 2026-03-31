"use client";
import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import { get, post, put } from "@/lib/api";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import defaultImage from "../../assets/images/default_product_image.png";
import Link from "next/link";
import CommonModal from "../CommonComponent/CommonModal/CommonModal";
import CommonTextarea from "../CommonComponent/CommonTextArea/CommonTextArea";
import { useBlockedKeywords } from "@/hooks/useBlockedKeywords";
import Image from "next/image";
import CropperModal from "../CommonComponent/ImageGallery/CropperModal";
import { _SUCCESS } from "@/lib/toastStyles";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs, FreeMode } from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import { BellRing, Heart, Info, Plus, ShoppingCart, X } from "lucide-react";
import profileImage from "../../assets/images/profile.jpg";
import { formatSmartDateTime } from "@/lib/common";
import { Rating } from 'react-simple-star-rating'
import { set } from "date-fns";



interface Term {
    id: string;
    name: string;
    slug: string;
}


type FormFields = {
    rating: number;
    desc: string;
    anonymous: boolean
};

interface Attribute {
    id: string;
    name: string;
    slug: string;
    terms: Term[];
}


const NewProductDetailsComponent = () => {

    const params = useParams();
    const { slug } = params;
    const { allBlockKeywords } = useBlockedKeywords();
    const [productDetails, setProductDetails] = useState<any>(null)
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [isImageLoading, setIsImageLoading] = useState(false);
    const [productImages, setProductImages] = useState<any>([]);
    const [productReviews, setProductReviews] = useState<any>([]);
    const [totalReviews, setTotalReviews] = useState(0);
    const [openModal, setOpenModal] = useState(false);
    const [additionalImagePreviews, setAdditionalImagePreviews] = useState<string[]>([]);
    const [galleryImages, setGalleryImages] = useState<any>([]);
    const [galleryImageUploadImageError, setGalleryImageUploadImageError] = useState<any>(null);

    const [isCropperOpen2, setIsCropperOpen2] = useState(false);
    const [currentImageToCrop2, setCurrentImageToCrop2] = useState<string>('');
    const [pendingFile2, setPendingFile2] = useState<File | null>(null);
    const [errors, setErrors] = useState<string>('');

    const [selectedReview, SetSelectedReview] = useState<any>([]);
    const [isSelectedReviewModalOpen, setIsSelectedReviewModalOpen] = useState(false);

    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);

    const [form, setForm] = useState<FormFields>({
        rating: 0,
        desc: '',
        anonymous: false
    });
    const ratingLabels: Record<number, string> = {
        1: "Very Bad",
        2: "Bad",
        3: "Average",
        4: "Good",
        5: "Excellent",
    };
    const ratingColors: Record<number, string> = {
        1: "#D80000",
        2: "#D80000",
        3: "#ff951c",
        4: "#468F6D",
        5: "#468F6D",
    };


    const handleGetreviewImages = (feedback: any) => {
        SetSelectedReview(feedback)
    }




    const fetchProductDetails = async () => {
        try {
            const productDetails = await get(`/customer/product-details/${slug}`)
            const details = productDetails?.data?.data

            const images = details?.images || [];
            const mainImageIndex = images.findIndex((img: any) => img.main_image === true);

            setProductDetails(details);
            setProductImages(images);
            setSelectedImageIndex(mainImageIndex !== -1 ? mainImageIndex : 0);
        } catch (error) {
            console.error("error", error)
        }
    };

    useEffect(() => {
        fetchProductDetails()
    }, []);


    const handleClose = () => {
        setOpenModal(false)
        setForm({
            rating: 0,
            desc: '',
            anonymous: false
        })
        setGalleryImages([]);
        setAdditionalImagePreviews([]);
        setGalleryImageUploadImageError(null)
    };

    const handleRatingChange = (value: number) => {
        setErrors("")
        setForm(f => ({ ...f, rating: value }));
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const target = e.target;
        const { name, type, value } = target;
        const finalValue = type === 'checkbox'
            ? (target as HTMLInputElement).checked
            : value;

        setForm(f => ({
            ...f,
            [name]: finalValue,
        }));
    };


    const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGalleryImageUploadImageError("");
        const files = Array.from(e.target.files || []);

        if (!files.length) return;
        e.target.value = "";

        const validImages: File[] = [];
        let invalidMessage = "";

        const imageFiles = files.filter(file => file.type.startsWith("image/"));

        if (imageFiles.length === 0) {
            setGalleryImageUploadImageError("Please upload only image files.");
            return;
        }

        const validateImage = (file: File): Promise<File | null> => {
            return new Promise((resolve) => {
                if (file.size > 1 * 1024 * 1024) {
                    invalidMessage = "Each image must be ≤ 1MB.";
                    return resolve(null);
                }

                const img = new window.Image();
                const reader = new FileReader();

                const firstFile = file;
                reader.onload = (event) => {
                    const imageUrl = event.target?.result as string;
                    setCurrentImageToCrop2(imageUrl);
                    setPendingFile2(firstFile);
                    setIsCropperOpen2(true);
                };
                reader.readAsDataURL(firstFile);
            });
        };

        Promise.all(imageFiles.map(validateImage)).then((validated) => {
            const filteredValidImages = validated.filter((img): img is File => img !== null);

            const totalImagesAfterUpload = (galleryImages?.length || 0) + filteredValidImages.length;

            if (totalImagesAfterUpload > 5) {
                setGalleryImageUploadImageError("Maximum 5 images are allowed.");
                return;
            }
            if (filteredValidImages.length === 0) {
                setGalleryImageUploadImageError(invalidMessage || "Invalid image(s) uploaded.");
                return;
            }
            setGalleryImages((prev: any) => [...prev, ...filteredValidImages]);

            filteredValidImages.forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    setAdditionalImagePreviews(prev => [...prev, e.target?.result as string]);
                };
                reader.readAsDataURL(file);
            });
        });

    };


    const removeAdditionalImage = async (index: number) => {
        const newImages = galleryImages.filter((_: any, i: any) => i !== index);
        const DeleteImages = galleryImages.find((_: any, i: any) => i === index);
        const newPreviews = additionalImagePreviews.filter((_, i) => i !== index);
        setGalleryImages(newImages);
        setAdditionalImagePreviews(newPreviews);
    };


    const handleSubmit = async () => {
        try {
            if (form.rating === 0) {
                setErrors("Please rate the product.");
                return;
            }
            if (galleryImageUploadImageError) {
                return;
            }
            const ratingFormData = new FormData();
            ratingFormData.append('product_id', productDetails?.id);
            ratingFormData.append('ratings', form.rating.toString());
            ratingFormData.append('description', form.desc);
            ratingFormData.append('anonymous', form.anonymous.toString());
            galleryImages.forEach((image: any) => {
                ratingFormData.append('images', image);
            })
            const submit = await post("/feedback", ratingFormData)
            if (submit) {
                setOpenModal(false)
                setForm({
                    rating: 0,
                    desc: '',
                    anonymous: false
                })
                setGalleryImages([]);
                setAdditionalImagePreviews([]);
                fetchProductDetails()
                _SUCCESS("Your review is submitted successfully.")
            }
        } catch (error) {
            console.log("error", error);
        }
    };


    const handleCropperClose2 = () => {
        setIsCropperOpen2(false);
        setCurrentImageToCrop2('');
        setPendingFile2(null);
    };

    const handleMultipleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile2) return;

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

        };
        reader.readAsDataURL(croppedFile);

        setPendingFile2(null);
        setCurrentImageToCrop2('');
        setIsCropperOpen2(false);
    };


    console.log(productDetails, "productDetails")
    return (
        <>
            <div className="!mb-4 text-sm flex items-center gap-1 !px-1">
                <Link href="/" className="text-[#A5A5A5]! hover:text-[#FF4500]! no-underline">
                    Home
                </Link>
                <span>/</span>
                {productDetails?.categories?.length > 0 && (
                    <>
                        <Link
                            href={`/explore/${productDetails?.categories[0]?.slug}`}
                            className="text-[#A5A5A5]! hover:text-[#FF4500]! no-underline whitespace-nowrap"
                        >
                            {productDetails?.categories[0]?.name}
                        </Link>
                        <span>/</span>
                    </>
                )}
                <span className="font-medium whitespace-nowrap">{productDetails?.name}</span>
            </div>
            <div className="w-full flex flex-col md:flex-row gap-4 !px-1 cardbox">
                <div className="productslider_box">
                    <div className="mainswiper_box">
                        <Swiper
                            modules={[Navigation, Pagination, Thumbs]}
                            spaceBetween={10}
                            // navigation={true}
                            pagination={{ clickable: true }}
                            thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                            className="main-swiper aspect-square"
                            loop={true}
                        >
                            {productImages.map((image: any, index: any) => (
                                <SwiperSlide key={index}>
                                    {/* <Image
                                            src={image.url}
                                            alt={image.alt}
                                            className="w-full h-full object-cover"
                                            height={1350}
                                            width={1080}
                                        /> */}
                                    <FallbackImage src={image.src} alt={image.alt} defaultSrc={defaultImage} width={1080} height={1350} className="" />
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                    <div className="thumbswiper_box">
                        <Swiper
                            onSwiper={setThumbsSwiper}
                            modules={[FreeMode, Navigation, Thumbs]}
                            spaceBetween={12}
                            slidesPerView={4}
                            freeMode={true}
                            watchSlidesProgress={true}
                            className="thumb-swiper"
                        >
                            {productImages.map((image: any, index: any) => (
                                <SwiperSlide key={index}>
                                    <div className="aspect-square  rounded-xl overflow-hidden cursor-pointer common_border transition-colors">
                                        {/* <Image
                                                src={image.url}
                                                alt={image.alt}
                                                className="w-full h-full object-cover"
                                                height={800}
                                                width={800}
                                            /> */}
                                        <FallbackImage src={image.src} alt={image.alt} defaultSrc={defaultImage} className='!h-[100%] !w-[100%]' width={800} height={800} />
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>

                    <div className="hidden md:block">
                        <div className="flex w-full !gap-4 mt-5! ">
                            <button className="flex-1 cursor-pointer flex items-center justify-center !gap-2 !py-3 rounded-lg font-semibold text-[#FF4500] border-1 border-[#FF4500]">
                                <Heart className="w-5 h-5" />
                                Wishlist
                            </button>
                            {
                                (productDetails?.out_of_stock && productDetails?.stock_quantity === 0) ?
                                    <Link href={`${process.env.NEXT_PUBLIC_BASE_URL}/product/${productDetails?.slug}`} className="flex-1 cursor-pointer flex items-center justify-center !gap-2 !py-3 rounded-lg font-semibold text-white bg-[#FF4500] ">
                                        <BellRing className="w-5 h-5" />
                                        Notify me
                                    </Link> :
                                    <Link href={`${process.env.NEXT_PUBLIC_BASE_URL}/product/${productDetails?.slug}`} className="flex-1 cursor-pointer flex items-center justify-center !gap-2 !py-3 rounded-lg font-semibold text-white bg-[#FF4500] ">
                                        <ShoppingCart className="w-5 h-5" />
                                        Add to Cart
                                    </Link>
                            }
                        </div>
                    </div>
                </div>

                <div>
                    {/* Product name */}
                    <p className="text-2xl font-semibold common_text_color !px-2">
                        {productDetails?.name}
                    </p>

                    {/* Product price and stock */}
                    <div className="flex gap-4 items-center mb-2! !px-2">
                        <span className="text-2xl font-bold text-[#FF4500]">₹{productDetails?.mrp}</span>
                        {productDetails?.out_of_stock && productDetails?.stock_quantity === 0 && (
                            <span className="flex items-center justify-center text-sm text-red-600 bg-red-200 rounded-md py-1! px-2!">
                                Out of Stock
                            </span>
                        )}
                    </div>

                    {/* Product Attributes */}
                    <div className="!px-1">
                        <AttributesSelector attributes={productDetails?.attributes} />
                    </div>

                    {/* Product Description */}
                    <div className="!my-4 !px-2">
                        <p className="!mb-0 common_text_color">Description</p>
                        <p className="">{productDetails?.description}</p>
                    </div>

                    {productDetails?.seller && (
                        <div className=" rounded-lg text-sm !space-y-1 !px-2">
                            <span className="font-semibold !ml-1 common_text_color">Seller:</span>
                            <p className="flex items-center !gap-2 cursor-pointer">
                                <FallbackImage src={productDetails?.seller?.sellerProfile?.business_logo} alt={productDetails?.seller?.sellerProfile?.business_logo} defaultSrc={profileImage} width={1080} height={1350} className="h-[50px] !w-[50px] rounded-full !m-0" />
                                <span className="common_text_color">{productDetails?.seller?.sellerProfile?.business_name}</span>
                            </p>
                        </div>
                    )}

                </div>


            </div>

            {/* Review Section */}
            {
                productDetails?.average_rating &&
                <div className="!mt-5 !px-2 cardbox">

                    <>
                        <p className="!mb-1 common_text_color text-[15px]">{`Ratings & Reviews`}</p>
                        <div className="flex items-center justify-between !mt-2">
                            <div className="flex flex-col items-center gap-2 ">
                                <div className="flex gap-1 self-start  rounded text-sm font-medium">
                                    <span>{productDetails?.average_rating}</span>
                                    <span className="text-sm">{`/ 5`}</span>
                                    {/* <Rating initialValue={productDetails?.average_rating} /> */}
                                </div>
                                <span className="text-sm">
                                    {productDetails?.ratingCount} Ratings & {productDetails?.reviewCount} Reviews
                                </span>
                            </div>
                            {
                                productDetails?.canReview &&
                                <button className="common_btn !px-1"
                                    onClick={() => { setOpenModal(true) }}
                                >Rate Product</button>
                            }
                        </div>
                    </>


                    <div className="flex gap-2 overflow-x-scroll common_modal_scrollbar !mt-2">
                        {
                            productDetails?.customerFeedback?.length > 0 && productDetails?.customerFeedback?.map((feedback: any) => (
                                <ReviewCard key={feedback?.id} feedback={feedback} handleGetreviewImages={handleGetreviewImages} />
                            ))
                        }
                    </div>
                </div>
            }


            <div className="block md:hidden !px-2">
                <div className="flex w-full !gap-4 mt-5! ">
                    <button className="flex-1 cursor-pointer flex items-center justify-center !gap-2 !py-3 rounded-lg font-semibold text-[#FF4500] border-1 border-[#FF4500]">
                        <Heart className="w-5 h-5" />
                        Wishlist
                    </button>
                    <button className="flex-1 cursor-pointer flex items-center justify-center !gap-2 !py-3 rounded-lg font-semibold text-white bg-[#FF4500] ">
                        <ShoppingCart className="w-5 h-5" />
                        Add to Cart
                    </button>
                </div>
            </div>


            <CommonModal open={openModal} onClose={handleClose}
                title={"Rate your purches"} className='!w-[95%] md:!w-[80%] lg:!max-w-[800px]'>
                <div className="space-y-4">
                    <div className="mb-4!">
                        <p className="text-base font-semibold !mb-1">Rate this product</p>
                        <div className="flex items-center justify-between gap-2 w-full">
                            <div className="flex items-center gap-2 flex-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onMouseEnter={() => handleRatingChange(star)}
                                        className="focus:outline-none cursor-pointer"
                                    >
                                        <span
                                            className={`text-4xl transition-colors ${star <= form.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                                                }`}
                                        >
                                            ★
                                        </span>
                                    </button>
                                ))}
                                {errors && (
                                    <p className="text-xs text-red-500 !mt-1">{errors}</p>
                                )}
                                {form.rating > 0 && (
                                    <span
                                        className="text-xs font-semibold"
                                        style={{ color: ratingColors[form.rating] }}
                                    >
                                        {ratingLabels[form.rating]}
                                    </span>
                                )}
                            </div>
                            <label className="flex items-center gap-1 text-xs cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="anonymous"
                                    checked={form.anonymous}
                                    onChange={handleChange}
                                    className="cursor-pointer"
                                />
                                Post review as anonymous
                            </label>
                        </div>
                    </div >
                    <div>
                        <p className="text-base font-semibold !mb-3">Review this product</p>
                        <div>
                            <CommonTextarea
                                value={form.desc}
                                onChange={handleChange}
                                name="desc"
                                label='Description'
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium !my-2">{`Upload Images (Max 5)`}</label>
                        {galleryImageUploadImageError?.length > 0 && <p className="text-xs text-red-800 !mt-1 text-center">{galleryImageUploadImageError}</p>}
                        <div className="grid grid-cols-4 gap-2">
                            <div className="relative">
                                <div className={`aspect-square rounded-lg transition-colors flex items-center justify-center cursor-pointer ${galleryImageUploadImageError?.length > 0 ? "!border !border-red-800" : "common_border"}`}>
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
                                    {<button onClick={() => removeAdditionalImage(index)}
                                        className="absolute -top-2 -right-2 bg-[var(--sk-primary-color)] text-white rounded-full !p-[1px] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer "
                                    >
                                        <X className="!h-3 !w-3" />
                                    </button>}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className='flex justify-end gap-4 !mt-5'>
                        <button className="common_btn2_active" onClick={handleClose}>
                            Close
                        </button>
                        <button className="common_btn2" onClick={handleSubmit}>
                            Submit
                        </button>
                    </div>
                </div >
            </CommonModal >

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


            {/* <CommonModal open={isSelectedReviewModalOpen} onClose={() => setIsSelectedReviewModalOpen(false)} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]' >
                
            </CommonModal> */}
        </>
    )
}

export default NewProductDetailsComponent;



function AttributesSelector({ attributes }: { attributes: Attribute[] }) {
    const [selectedValues, setSelectedValues] = useState<Record<string, string | null>>({});

    const handleSelect = (attrId: string, value: string) => {
        setSelectedValues((prev) => ({
            ...prev,
            [attrId]: value,
        }));
    };
    useEffect(() => {
        if (attributes?.length) {
            const preselected: Record<string, string> = {};
            attributes.forEach((attr) => {
                if (attr?.terms?.length === 1) {
                    preselected[attr.id] = attr.terms[0].name;
                }
            });
            setSelectedValues((prev) => ({ ...prev, ...preselected }));
        }
    }, [attributes]);


    return (
        <div className="!space-y-3">
            {attributes?.map((attr) => (
                <div key={attr?.id} className=" !p-1">
                    <p className="text-base font-semibold mb-1! common_text_color">
                        {attr?.name}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {attr?.terms.map((term: any) => (
                            <button
                                key={term?.id}
                                onClick={() => handleSelect(attr?.id, term?.name)}
                                className={`
                                            !px-[11px] !py-[6px] border-[1px] text-sm font-medium transition-all duration-200 cursor-pointer
                                            ${attr?.id === "1" ? "w-8 h-8 rounded-md" : "rounded-md"}
                                            ${selectedValues[attr?.id] === term?.name
                                        ? "border-[#FF4500] border-2"
                                        : "hover:border-[#FF4500]"}
                                            `}
                                style={attr?.id === "1" ? { backgroundColor: term?.name } : {}}
                                title={term?.name}
                            >
                                {attr?.id === "1" ? "" : term?.name}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

function ReviewCard({ feedback, handleGetreviewImages }: { feedback: any; handleGetreviewImages: any }) {
    return (
        <div className="!w-[200px] min-w-[200px] common_border rounded-xl shadow-sm !p-4 cardbox flex flex-col gap-3">
            {/* Reviewer Info */}
            <div className="flex items-center gap-3" onClick={() => handleGetreviewImages(feedback?.userReviewImage)}>
                <Image
                    src={profileImage}
                    alt="profile"
                    width={40}
                    height={40}
                    className="!h-[50px] !w-[50px] rounded-full object-cover"
                />
                <div>
                    <p className="font-medium common_text_color !mb-0 text-sm">
                        {feedback?.anonymous
                            ? "Anonymous"
                            : feedback?.user?.first_name
                                ? `${feedback?.user?.first_name} ${feedback?.user?.last_name}`
                                : "Anonymous"}
                    </p>
                    <p className="text-xs text-gray-500">
                        {formatSmartDateTime(feedback?.created_at)}
                    </p>
                </div>
            </div>

            {/* Rating Badge */}
            <div className="inline-flex items-center gap-1 !px-2 py-[2px] rounded-md bg-[#468F6D] text-white text-xs font-medium w-fit">
                <i className="fa-solid fa-star text-[10px]"></i>
                <span>{feedback?.ratings}</span>
            </div>

            {/* Review Text */}
            <p className="text-sm line-clamp-4">
                {feedback?.description}
            </p>

            {/* Review Images */}
            <div className=" !w-full">
                {feedback?.userReviewImage?.length > 0 && (
                    <div className="flex items-center justify-start  !w-full overflow-x-scroll gap-2 !mt-1 common_modal_scrollbar">
                        {feedback?.userReviewImage?.map((image: any, index: number) => (
                            <FallbackImage
                                key={index}
                                src={image?.src}
                                alt="review_image"
                                defaultSrc={defaultImage}
                                width={50}
                                height={50}
                                className="h-12 !w-[50px] rounded-md object-cover !m-0"
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}