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
    const router = useRouter()
    const params = useParams();
    const reel_id = params?.id;
    const [reelDetails, setReelDetails] = useState<any>(null);
    const getReelsDetails = async () => {
        try {
            const reportData = await get(`/reels/seller/${reel_id}`)
            setReelDetails(reportData.data.data)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    useEffect(() => {
        getReelsDetails()
    }, [reel_id])

    const handleStatusChange = async (
        id: number,
        statusId: number
    ) => {
        try {
            const payload = {
                approval_status_id: +statusId
            }
            const update = await patch(`/reels/seller/${id}`, payload);
            router.push("/admin/reels")
            _SUCCESS(`Status updated successfully.`);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status");
        }
    };

    return (
        <>
            <AdminLayout>
                <div className="reelDetails_sec">
                    <h3 className='heading'>Reels View</h3>
                    {
                        reelDetails ?
                            <>
                                <div className="profile_wrap">
                                    <div className="profile_img">
                                        {/* <Image
                                            src={reelDetails?.seller.image || profileimg.src}
                                            alt="Profile"
                                            width={100}
                                            height={100}
                                        /> */}
                                        <FallbackImage src={reelDetails?.seller.image || profileimg.src} defaultSrc={profileimg} height={100} width={100} />
                                    </div>
                                    <div className="profile_info">
                                        <p className='name'>{`${reelDetails?.seller.first_name} ${reelDetails?.seller.last_name}`}</p>
                                        <p className='date'>{formatSmartDateTime(reelDetails?.seller.created_at)}</p>
                                    </div>
                                </div>

                                <div className="reelDetails_wrap">
                                    <div className="left">
                                        <div className='ReelsView_box'>
                                            {/* <div className="video_wrap">
                                    {reelDetails?.reel ? (
                                        <video
                                            src={reelDetails.reel}
                                            controls
                                            muted
                                        />
                                    ) : (
                                        "--"
                                    )}
                                </div> */}
                                            <div className="video_wrap">
                                                {reelDetails?.reel || reelDetails?.youtubeLink || reelDetails?.facebookLink ? (
                                                    <>
                                                        {reelDetails.source === "YOUTUBE" && reelDetails.youtubeLink ? (
                                                            <iframe
                                                                src={getYouTubeEmbedUrl(reelDetails.youtubeLink)}
                                                                title="YouTube video"
                                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                                allowFullScreen
                                                            />
                                                        ) : reelDetails.source === "FACEBOOK" && reelDetails.facebookLink ? (
                                                            <iframe
                                                                src={getFacebookEmbedUrl(reelDetails.facebookLink, 400)}
                                                                title="Facebook video"
                                                                allow="encrypted-media"
                                                                allowFullScreen
                                                            />
                                                        ) : (
                                                            reelDetails.reel && (
                                                                <video
                                                                    src={reelDetails.reel}
                                                                    controls={true}
                                                                    muted
                                                                />
                                                            )
                                                        )}
                                                    </>
                                                ) : (
                                                    "--"
                                                )}
                                            </div>
                                        </div>

                                        <div className="reelDetails_info cardbox">
                                            <h4 className='cardhead'>Product Information</h4>

                                            <div className="productInfoCard_wrap">

                                                {reelDetails?.products?.map((product: any, index: number) => (
                                                    <div className="productInfo_Card" key={index}>
                                                        <div className="productImage">
                                                            {/* <Image
                                                                src={product?.images[0]?.src || defaultImage.src}
                                                                alt="thumbnail"
                                                                width={150}
                                                                height={200}
                                                            /> */}
                                                            <FallbackImage src={product?.images[0]?.src || defaultImage} defaultSrc={defaultImage} height={200} width={150} />
                                                        </div>
                                                        <div className="details">
                                                            <p className='text name'>
                                                                <span className='bold'>{product?.name}</span>
                                                            </p>
                                                            <div className="wrapper">
                                                                <p className='text'>
                                                                    <span className='bold'>Price:</span>
                                                                    <span>₹{product?.mrp}</span>
                                                                </p>
                                                                <p className='text'>
                                                                    <span className='bold'>Shipping:</span>
                                                                    <span>₹{product?.shipping}</span>
                                                                </p>
                                                                <p className='text'>
                                                                    <span className='bold'>Product Code:</span>
                                                                    <span>{product?.sku}</span>
                                                                </p>
                                                                <p className='text'>
                                                                    <span className='bold'>Category:</span>
                                                                    <span>{product.categories[0]?.name || "--"}</span>
                                                                </p>
                                                                <p></p>
                                                                <p className='text'>
                                                                    <span className='bold'>Click Count:</span>
                                                                    <span>{product.clickCount[0]?.count || "0"}</span>
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}

                                            </div>
                                        </div>
                                    </div>
                                    <div className="right">
                                        <div className='thumbnail_wrap'>
                                            <h4 className='cardhead'>Thumbnail</h4>

                                            <div className="thumbnail_img mb-1!">
                                                {reelDetails?.thumbnail ?
                                                    // <Image
                                                    //     src={reelDetails.thumbnail || "--"}
                                                    //     alt="thumbnail"
                                                    //     width={150}
                                                    //     height={200}
                                                    // />
                                                    <FallbackImage src={reelDetails.thumbnail || defaultImage.src} defaultSrc={defaultImage} height={200} width={150} />

                                                    : (
                                                        "--"
                                                    )}
                                            </div>
                                            <div className='flex justify-between'>
                                                <div className=''>
                                                    <i className="fa-solid fa-eye w-6 h-6 text-gray-600"></i>
                                                    <span><span>{reelDetails?.views || 0}</span></span>
                                                </div>
                                                <div>
                                                    <i className="fas fa-heart w-6 h-6 text-red-600"></i>
                                                    <span>{reelDetails?.likes || 0}</span>
                                                </div>
                                            </div>

                                            {reelDetails && (
                                                <div className="button_wrap">
                                                    {reelDetails.approval_status.title === "pending" && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                className="btn Approve_btn"
                                                                onClick={() => handleStatusChange(reelDetails.id, 2)}
                                                            >
                                                                <i className="fa-solid fa-check"></i> Approve
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="btn Reject_btn"
                                                                onClick={() => handleStatusChange(reelDetails.id, 3)}
                                                            >
                                                                <i className="fa-solid fa-xmark"></i> Reject
                                                            </button>
                                                        </>
                                                    )}

                                                    {reelDetails.approval_status.title === "approved" && (
                                                        <button
                                                            type="button"
                                                            className="btn Approve_btn cursor-not-allowed!"
                                                            disabled
                                                        >
                                                            <i className="fa-solid fa-check"></i> Approved
                                                        </button>
                                                    )}

                                                    {reelDetails.approval_status.title === "rejected" && (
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
