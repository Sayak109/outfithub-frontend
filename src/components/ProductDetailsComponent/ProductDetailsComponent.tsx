"use client";

import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import { get, post, put } from "@/lib/api";
import { Heart, Info, Plus, ShoppingCart, Star, X, Zap } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import defaultImage from "../../assets/images/default_product_image.png";
import Link from "next/link";
import CommonModal from "../CommonComponent/CommonModal/CommonModal";
import CommonTextarea from "../CommonComponent/CommonTextArea/CommonTextArea";
import { buildBlockedKeywordMessage } from "@/lib/common";
import { useBlockedKeywords } from "@/hooks/useBlockedKeywords";
import Image from "next/image";
import CropperModal from "../CommonComponent/ImageGallery/CropperModal";
import { _SUCCESS } from "@/lib/toastStyles";

export default function ProductDetailsPage() {
    return (
        <DetailsPageContent />
    );
}

interface Term {
    id: string;
    name: string;
    slug: string;
}

interface Attribute {
    id: string;
    name: string;
    slug: string;
    terms: Term[];
}
type FormFields = {
    rating: number;
    desc: string;
    anonymous: boolean
};

export const DetailsPageContent = () => {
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
    }

    const productReview = async (rowsPerPage: number) => {
        try {
            const paylaod = {
                page: 1,
                rowsPerPage: rowsPerPage
            }
            const reviewDetails = await put(`/feedback/product/${productDetails?.id}`, paylaod)
            const details = reviewDetails?.data?.data?.Feedback
            setProductReviews(details)
            setTotalReviews(reviewDetails?.data?.data?.Total)
        } catch (error) {
            console.error("error", error)
        }
    }

    useEffect(() => {
        if (productDetails) {
            productReview(5)
        }
    }, [productDetails])

    useEffect(() => {
        fetchProductDetails()
    }, [])

    const handleThumbnailClick = (index: number) => {
        if (index !== selectedImageIndex) {
            setIsImageLoading(true);
            setSelectedImageIndex(index);
            setTimeout(() => setIsImageLoading(false), 150);
        }
    };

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
    }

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

    const handleRatingChange = (value: number) => {
        setErrors("")
        setForm(f => ({ ...f, rating: value }));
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
                        <p className="text-base font-semibold mb-1!">
                            {attr?.name}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {attr?.terms.map((term: any) => (
                                <button
                                    key={term?.id}
                                    onClick={() => handleSelect(attr?.id, term?.name)}
                                    className={`
                                            !px-3.5 !py-2 border text-sm font-medium transition-all duration-200 cursor-pointer
                                            ${attr?.id === "1" ? "w-8 h-8 rounded-md" : "rounded-full"}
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
    }

    return (
        <>
            <div className="min-h-screen !px-4 !py-6 cardbox">
                <div className="!mb-4 text-sm flex items-center gap-1">
                    <Link href="/" className="text-[#A5A5A5]! hover:text-[#FF4500]! no-underline">
                        Home
                    </Link>
                    <span>/</span>
                    {productDetails?.categories?.length > 0 && (
                        <>
                            <Link
                                href={`/explore/${productDetails?.categories[0]?.slug}`}
                                className="text-[#A5A5A5]! hover:text-[#FF4500]! no-underline"
                            >
                                {productDetails?.categories[0]?.name}
                            </Link>
                            <span>/</span>
                        </>
                    )}
                    <span className="font-medium">{productDetails?.name}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-8 lg:grid-cols-12">
                    <div className="lg:col-span-5 md:col-span-3 flex items-start !gap-4">
                        <div className="flex flex-col !gap-3 overflow-y-auto max-h-[500px]">
                            {productImages.map((image: any, index: number) => (
                                <button
                                    key={image.id}
                                    onMouseEnter={() => handleThumbnailClick(index)}
                                    className={`w-16 h-20 rounded-md cursor-pointer overflow-hidden border transition-all duration-200
                                                ${selectedImageIndex === index
                                            ? "border-[#FF4500]"
                                            : "border-gray-300 hover:border-[#FF4500]"}`}
                                >
                                    <FallbackImage
                                        height={100}
                                        width={100}
                                        src={image?.src}
                                        defaultSrc={defaultImage}
                                        className="object-cover w-full h-full"
                                    />
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col w-full max-w-md !gap-4">
                            <div className="aspect-[3/4] rounded-md overflow-hidden border">
                                <FallbackImage
                                    height={1400}
                                    width={1400}
                                    src={productImages[selectedImageIndex]?.src}
                                    alt={productImages[selectedImageIndex]?.alt}
                                    defaultSrc={defaultImage}
                                    className="object-cover w-full h-full"
                                />
                            </div>

                            <div className="flex w-full !gap-4 mt-5!">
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
                    </div>

                    <div className="lg:col-span-6 md:col-span-5 flex flex-col !space-y-6">
                        <div className="mb-1!">
                            <p className="text-2xl font-semibold">{productDetails?.name}</p>
                        </div>

                        <div className="flex gap-4 mb-2!">
                            <span className="text-2xl font-bold text-[#FF4500]">₹{productDetails?.mrp}</span>
                            {productDetails?.out_of_stock && (
                                <span className="flex items-center justify-center text-sm text-red-600 bg-red-200 rounded-md py-1! px-2!">
                                    Out of Stock
                                </span>
                            )}
                        </div>

                        <div>
                            <AttributesSelector attributes={productDetails?.attributes} />
                        </div>

                        <div className="flex !gap-2 text-sm ">
                            <span className="font-semibold">Category:</span>
                            <span>{productDetails?.categories?.map((c: any) => c.name).join(" | ")}</span>
                        </div>
                        <div className="flex !gap-2 text-sm ">{productDetails?.description}</div>

                        {productDetails?.seller && (
                            <div className="!p-4 border rounded-lg text-sm !space-y-1">
                                <p>
                                    <span className="font-semibold">Product Code:</span> {productDetails?.sku}
                                </p>
                                <p className="flex items-center !gap-2 cursor-pointer">
                                    <span className="font-semibold                                                                  ">Seller:</span> {productDetails?.seller?.sellerProfile?.business_name}
                                    <Info className="w-4 h-4 " />
                                </p>
                            </div>
                        )}

                        {productReviews?.length > 0 && (
                            <div className="border-t pt-3">
                                <p className="font-medium !mb-2">Ratings & Reviews</p>

                                {productDetails?.average_rating && (
                                    <div className="flex items-center justify-between !mt-2">
                                        <div className="flex items-center gap-2 flex-1">
                                            <div className="flex items-center gap-1 bg-[#2B96D5] text-white !px-3  rounded-full text-sm font-medium">
                                                <span>{productDetails?.average_rating}</span>
                                                <span className="text-xl">★</span>
                                            </div>
                                            <span className="text-sm">
                                                {productDetails?.ratingCount} Ratings & {productDetails?.reviewCount} Reviews
                                            </span>
                                        </div>
                                        {
                                            productDetails?.canReview &&
                                            <button className="common_btn"
                                                onClick={() => { setOpenModal(true) }}
                                            >Rate Product</button>
                                        }
                                    </div>
                                )}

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
                                        </div>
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
                                    </div>
                                </CommonModal>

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

                                {
                                    productDetails?.customerFeedback?.length > 0 &&
                                    productDetails?.customerFeedback?.map((review: any) => (
                                        <div key={review.id} className="border-b last:border-0 !py-3">
                                            <div className="flex items-center gap-2 !mb-2">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-medium text-sm !m-0">
                                                        {review.user?.first_name} {review.user?.last_name}
                                                    </p>
                                                    <p className="text-xs !m-0">
                                                        {new Date(review?.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 !mb-1">
                                                <span className="!px-2 !py-0.5 rounded-full text-xs font-semibold bg-[#2B96D5] text-white">
                                                    {review?.ratings} ★
                                                </span>
                                            </div>

                                            {review.description && (
                                                <p className="text-sm">{review?.description}</p>
                                            )}

                                            {review?.userReviewImage?.length > 0 && (
                                                <div className="flex gap-2 !mt-2">
                                                    {review?.userReviewImage?.map((image: any, index: number) => (
                                                        <button
                                                            key={index}
                                                        >
                                                            <FallbackImage
                                                                height={80}
                                                                width={80}
                                                                src={image?.src}
                                                                defaultSrc={defaultImage}
                                                                className="w-16 h-16 object-cover rounded border"
                                                            />
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))

                                }
                                {productReviews.map((review: any) => (
                                    <div key={review.id} className="border-b last:border-0 !py-3">
                                        <div className="flex items-center gap-2 !mb-2">
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium text-sm !m-0">
                                                    {review?.anonymous === false ? `${review.user?.first_name} ${review.user?.last_name}` : "Anonymous"}

                                                </p>
                                                <p className="text-xs !m-0">
                                                    {new Date(review.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 !mb-1">
                                            <span className="!px-2 !py-0.5 rounded-full text-xs font-semibold bg-[#2B96D5] text-white">
                                                {review.ratings} ★
                                            </span>
                                        </div>

                                        {review.description && (
                                            <p className="text-sm">{review.description}</p>
                                        )}

                                        {review.userReviewImage?.length > 0 && (
                                            <div className="flex gap-2 !mt-2">
                                                {review.userReviewImage.map((image: any, index: number) => (
                                                    <button
                                                        key={image.id}
                                                    >
                                                        <FallbackImage
                                                            height={80}
                                                            width={80}
                                                            src={image?.src}
                                                            defaultSrc={defaultImage}
                                                            className="w-16 h-16 object-cover rounded border"
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {totalReviews > 5 && productReviews.length < totalReviews && (
                                    <button
                                        onClick={() => productReview(totalReviews)}
                                        className="text-[#FF4500] font-semibold cursor-pointer text-sm hover:underline"
                                    >
                                        {` View all ${totalReviews} reviews >`}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </>
    )
}
