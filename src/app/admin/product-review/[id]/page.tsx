'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { get, patch } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import profileimg from "../../../../assets/images/profile.jpg";
import { formatSmartDateTime, getFacebookEmbedUrl, getYouTubeEmbedUrl } from '@/lib/common';
import defaultImage from "../../../../assets/images/default_image.jpg"
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';

export default function ReelsDetailsPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <ReelsDetailsPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const ReelsDetailsPageContent = () => {
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedDisplayImage, setSelectedDisplayImage] = useState<string | any>();
    const router = useRouter()
    const params = useParams();
    const review_id = params?.id;
    const [reviewDetails, setReviewDetails] = useState<any>(null);
    const getReelsDetails = async () => {
        try {
            const reviewData = await get(`/feedback/${review_id}`)
            setReviewDetails(reviewData.data.data)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    useEffect(() => {
        getReelsDetails()
    }, [review_id])

    const handleStatusChange = async (
        id: number,
        statusId: number
    ) => {
        try {
            const payload = {
                status_id: +statusId
            }
            const update = await patch(`/feedback/${id}`, payload);
            router.push("/admin/product-review")
            _SUCCESS(`Status updated successfully.`);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status");
        }
    };
    useEffect(() => {
        if (reviewDetails?.userReviewImage?.length > 0) {
            setSelectedDisplayImage(reviewDetails.userReviewImage[0].src);
            setSelectedImage(0);
        }
    }, [reviewDetails?.userReviewImage]);

    const handleImageClick = (index: number, src: string) => {
        setSelectedImage(index);
        setSelectedDisplayImage(src);
    };

    const RatingStars = ({ rating }: { rating: number }) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        return (
            <div className="flex items-center">
                {Array(fullStars).fill(0).map((_, i) => (
                    <span key={`full-${i}`} className="text-yellow-500 text-2xl">★</span>
                ))}
                {hasHalfStar && <span className="text-yellow-500 text-2xl">☆</span>}
                {Array(emptyStars).fill(0).map((_, i) => (
                    <span key={`empty-${i}`} className="text-gray-300 text-2xl">★</span>
                ))}
            </div>
        );
    }

    return (
        <>
            <AdminLayout>
                <div className="reviewDetails_sec">
                    <h3 className='heading'>Customer Review</h3>
                    {
                        reviewDetails ?
                            <>
                                <div className="profile_wrap">
                                    <div className="profile_img">
                                        <FallbackImage src={reviewDetails?.user?.image || profileimg?.src} defaultSrc={profileimg} height={100} width={100} />
                                    </div>
                                    <div className="profile_info">
                                        <p className='name'>{`${reviewDetails?.user?.first_name} ${reviewDetails?.user?.last_name}` || "--"}</p>
                                        <p className='date'>{formatSmartDateTime(reviewDetails?.user.created_at)}</p>
                                    </div>
                                </div>

                                <div className="reviewDetails_wrap flex flex-col lg:flex-row gap-3 items-start">
                                    <div className="left w-full lg:w-[35%] ">
                                        <div className='ReelsView_box'>
                                            {
                                                reviewDetails?.userReviewImage.length > 0 &&
                                                <div className="thumbnail_wrap !h-60">
                                                    <div className="common_bg_color common_border !p-4 m-4! rounded-md">
                                                        <div className="rounded-lg overflow-hidden !mb-4 !h-[190px]">
                                                            <FallbackImage
                                                                src={selectedDisplayImage || reviewDetails?.userReviewImage[0]?.src || defaultImage}
                                                                defaultSrc={defaultImage}
                                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                                height={800}
                                                                width={800}
                                                            />
                                                        </div>


                                                        <div className="flex gap-2 overflow-x-auto !pb-2 ml-10!">
                                                            {reviewDetails?.userReviewImage?.slice(0, 4).map((image: any, index: number) => (
                                                                <button
                                                                    type="button"
                                                                    key={image.id}
                                                                    onClick={() => {
                                                                        setSelectedImage(index);
                                                                        setSelectedDisplayImage(image.src);
                                                                    }}
                                                                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${selectedImage === index ? 'border-blue-600' : 'border-gray-200 hover:border-gray-300'
                                                                        }`}
                                                                >
                                                                    <img
                                                                        src={image.src}
                                                                        alt={`${image.name} ${index + 1}`}
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            }
                                        </div>
                                    </div>
                                    <div className="right w-full lg:w-[65%]">
                                        <div className="common_bg_color common_border !p-4 m-4! rounded-md">
                                            <div className="space-y-0.5">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold">Rating:</span>
                                                    <RatingStars rating={reviewDetails?.ratings || 0} />
                                                </div>
                                                {
                                                    reviewDetails?.description &&
                                                    <p className="text-base">
                                                        <span className="font-semibold">Description:</span> {reviewDetails?.description}
                                                    </p>
                                                }

                                            </div>
                                            <h4 className='cardhead mt-4!'>Product Information</h4>
                                            <div className="productInfoCard_wrap !h-auto">
                                                <div className="productInfo_Card">
                                                    <div className="productImage">
                                                        <FallbackImage src={reviewDetails?.product?.images[0]?.src || defaultImage} defaultSrc={defaultImage} height={200} width={150} />
                                                    </div>
                                                    <div className="details">
                                                        <p className='text name'>
                                                            <span className='bold'>Name:</span>
                                                            <span className='bold'>{reviewDetails?.product.name}</span>
                                                        </p>
                                                        <div className="space-y-2">
                                                            <p className='text'>
                                                                <span className='bold'>Price:</span>
                                                                <span>₹{reviewDetails?.product.mrp}</span>
                                                            </p>
                                                            <p className='text'>
                                                                <span className='bold'>Shipping:</span>
                                                                <span>₹{reviewDetails?.product.shipping}</span>
                                                            </p>
                                                            <p className='text'>
                                                                <span className='bold'>Product Code:</span>
                                                                <span>{reviewDetails?.product.sku}</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className='thumbnail_wrap'>
                                            {reviewDetails && (
                                                <div className="button_wrap">
                                                    {reviewDetails.approval_status.title === "pending" && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                className="btn Approve_btn"
                                                                onClick={() => handleStatusChange(reviewDetails.id, 2)}
                                                            >
                                                                <i className="fa-solid fa-check"></i> Approve
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="btn Reject_btn"
                                                                onClick={() => handleStatusChange(reviewDetails.id, 3)}
                                                            >
                                                                <i className="fa-solid fa-xmark"></i> Reject
                                                            </button>
                                                        </>
                                                    )}

                                                    {reviewDetails.approval_status.title === "approved" && (
                                                        <button
                                                            type="button"
                                                            className="btn Approve_btn cursor-not-allowed!"
                                                            disabled
                                                        >
                                                            <i className="fa-solid fa-check"></i> Approved
                                                        </button>
                                                    )}

                                                    {reviewDetails.approval_status.title === "rejected" && (
                                                        <button
                                                            type="button"
                                                            className="btn Reject_btn cursor-not-allowed!"
                                                            disabled
                                                        >
                                                            <i className="fa-solid fa-xmark"></i> Rejected
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </> : <> No Data Found </>
                    }
                </div>
            </AdminLayout >
        </>
    )
}
