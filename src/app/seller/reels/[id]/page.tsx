'use client';
import { get, patch, post, put } from '@/lib/api';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import profileimg from "../../../../assets/images/profile.jpg";
import { buildBlockedKeywordMessage, formatSmartDateTime, getFacebookEmbedUrl, getYouTubeEmbedUrl } from '@/lib/common';
import defaultImage from "../../../../assets/images/default_product_image.png";
import ClientLayout from '@/components/clientComponents/Layout/page';
import ValidSellerGuard from '@/components/clientComponents/ValidSellerGuard';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { Upload, Film, Play, ArrowLeft, ImagePlus } from 'lucide-react';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import ReelUploadImage from "../../../../assets/images/addReel.png";
export default function ReelsDetailsPage() {
    return (
        <ClientLayout>
            <ValidSellerGuard>
                < ReelsDetailsPageContent />
            </ValidSellerGuard>
        </ClientLayout>
    );
}



const ReelsDetailsPageContent = () => {
    const [activeTab, setActiveTab] = useState<'INAPP' | 'FACEBOOK' | 'YOUTUBE'>('INAPP');
    const [description, setDescription] = useState('');
    const [errors, setErrors] = useState<{
        thumbnail?: string;
        video?: string;
        facebookLink?: string;
        youtubeLink?: string;
        products?: string;
    }>({});
    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);
    const [facebookLink, setFacebookLink] = useState('');
    const [youtubeLink, setYoutubeLink] = useState('');
    const [thumbnailPreview, setThumbnailPreview] = useState<string>('');
    const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [videoPreview, setVideoPreview] = useState<string | null>("");
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const videoInputRef = useRef<HTMLInputElement | null>(null);
    const [products, setProducts] = useState<any[]>([]);

    const tabs = [
        { id: 'INAPP', label: 'In-App' },
        { id: 'FACEBOOK', label: 'Facebook' },
        { id: 'YOUTUBE', label: 'YouTube' }
    ] as const;

    const fetchProducts = async () => {
        try {
            const res = await put("/seller-product", {
                page: 1,
                rowsPerPage: 100000000,
                approval_status_id: 2
            });
            if (res) {
                setProducts(res?.data?.data?.Product)
            }

        } catch (error) {
            console.log("No product found")
        }
    }

    const handleFacebookChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFacebookLink(e.target.value);

        if (e.target.value.trim() !== "") {
            setErrors((prev) => ({ ...prev, facebookLink: "" }));
        }
    };
    const handleYoutubeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setYoutubeLink(e.target.value);

        if (e.target.value.trim() !== "") {
            setErrors((prev) => ({ ...prev, youtubeLink: "" }));
        }
    };

    const toggleProductSelection = (productId: string) => {
        const updated = products.map((p) =>
            p.id === productId ? { ...p, selected: !p.selected } : p
        );
        setProducts(updated);
        const hasSelected = updated.some((p) => p.selected);
        if (hasSelected) {
            setErrors((prev) => ({ ...prev, products: "" }));
        }
    };

    const router = useRouter()
    const params = useParams();
    const reel_id = params?.id;
    const isViewMode = reel_id !== 'new';

    const searchParams = useSearchParams();
    const modeParam = searchParams?.get('mode');

    const mode = reel_id === 'new'
        ? 'add'
        : modeParam === 'edit'
            ? 'edit'
            : 'view';

    const [reelDetails, setReelDetails] = useState<any>(null);

    const getReelsDetails = async () => {
        try {
            const res = await get(`/reels/${reel_id}`)
            setReelDetails(res?.data?.data)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }

    useEffect(() => {
        if (mode !== "add") {
            getReelsDetails()
        }
    }, [mode, reel_id]);

    useEffect(() => {
        if (mode === 'edit' && reelDetails) {
            setActiveTab(reelDetails?.source)
            setDescription(reelDetails?.desc || '');
            setThumbnailPreview(reelDetails?.thumbnail ? reelDetails.thumbnail : "");
            setVideoPreview(reelDetails?.reel || '');
            setFacebookLink(reelDetails?.facebookLink || '');
            setYoutubeLink(reelDetails?.youtubeLink || '');
            setProducts((prevProducts) =>
                prevProducts.map((p) => ({
                    ...p,
                    selected: reelDetails.products.some((rp: any) => rp.id === p.id),
                }))
            );
        };
    }, [mode, reelDetails, reel_id]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;
        event.target.value = "";

        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setCurrentImageToCrop(result);
                setPendingFile(file);
                setIsCropperOpen(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCropperClose2 = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };

    const handleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile) return;

        const croppedFile = new File([croppedImageBlob], pendingFile.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });


        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            setThumbnailFile(croppedFile);
            setThumbnailPreview(previewUrl);
        };
        reader.readAsDataURL(croppedFile);
        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
        setErrors((prev) => ({ ...prev, thumbnail: "" }));
    };

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleVideoClick = () => {
        videoInputRef.current?.click();
    }

    const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const previewUrl = URL.createObjectURL(file);
            setVideoPreview(previewUrl);
            setVideoFile(file)
        }
        setErrors((prev) => ({ ...prev, video: "" }));
    };

    useEffect(() => {
        fetchProducts()
        if (mode === "add") {
            setThumbnailPreview("");
            setVideoPreview("");
            setFacebookLink("")
            setYoutubeLink("")
            setDescription("")
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        if (videoInputRef.current) {
            videoInputRef.current.value = "";
        }
    }, [activeTab]);


    const validateForm = () => {
        const newErrors: typeof errors = {};

        const selectedProductIds = products
            .filter((product) => product.selected)
            .map((product) => product.id);
        if (selectedProductIds.length === 0) {
            newErrors.products = "Please select at least one product";
        }

        if (mode === "add" && !thumbnailFile) {
            newErrors.thumbnail = "Please upload a thumbnail";
        }

        if (mode === "add" && activeTab === "INAPP") {
            if (!videoFile) {
                newErrors.video = "Please upload a reel video";
            }
        }

        if (activeTab === "FACEBOOK") {
            if (!facebookLink) {
                newErrors.facebookLink = "Please enter a Facebook link";
            }
        }

        if (activeTab === "YOUTUBE") {
            if (!youtubeLink) {
                newErrors.youtubeLink = "Please enter a YouTube link";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    type ThumbnailUploaderProps = {
        thumbnailPreview: string;
        fileInputRef: React.RefObject<HTMLInputElement>;
        handleImageClick: () => void;
        handleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
        isCropperOpen: boolean;
        currentImageToCrop: string;
        handleCropperClose: () => void;
        handleCropComplete: (croppedImageBlob: Blob) => void;
    };

    type VideoUploaderProps = {
        videoPreview: string | null;
        fileInputRef: React.RefObject<HTMLInputElement | null>;
        handleVideoClick: () => void;
        handleVideoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    };

    const ThumbnailUploader: React.FC<ThumbnailUploaderProps> = ({
        thumbnailPreview,
        fileInputRef,
        handleImageClick,
        handleImageUpload,
        isCropperOpen,
        currentImageToCrop,
        handleCropperClose,
        handleCropComplete,
    }) => {
        return (
            <div className="rounded-2xl !p-8 !mb-1 border-2 border-dashed common_border_color hover:border-[#FF4500] transition-colors cursor-pointer group">
                <div className="text-center" onClick={handleImageClick}>
                    <div className="!w-[250px] !h-[320px] rounded-xl !mx-auto  flex items-center justify-center transition-colors overflow-hidden">
                        {thumbnailPreview ? (
                            <img
                                src={thumbnailPreview}
                                alt="Thumbnail"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <ImagePlus className="w-[150px] h-[150px] hover:text-[#FF4500]" />
                        )}
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                    />
                    {!thumbnailPreview && <p className="text-lg mt-2">Upload Thumbnail</p>}
                </div>

                <CommonModal
                    open={isCropperOpen}
                    onClose={handleCropperClose}
                    title="Crop Image"
                    className="!w-[95%] md:!w-[80%] lg:!max-w-[550px]"
                >
                    <CropperModal
                        isOpen={isCropperOpen}
                        imageUrl={currentImageToCrop}
                        onClose={handleCropperClose}
                        onCropComplete={handleCropComplete}
                        cropWidth={400}
                        cropHeight={400}
                        className="max-h-[75vh]"
                    />
                </CommonModal>
            </div>
        );
    };

    const VideoUploader: React.FC<VideoUploaderProps> = ({
        videoPreview,
        fileInputRef,
        handleVideoClick,
        handleVideoUpload,
    }) => {
        return (
            <div
                className="rounded-2xl !p-8 border-2 border-dashed common_border_color hover:border-[#FF4500] transition-colors cursor-pointer group text-center"
                onClick={handleVideoClick}
            >
                <div className=" !w-[250px] !h-[320px] rounded-xl !mx-auto flex items-center justify-center transition-colors overflow-hidden">
                    {videoPreview ? (
                        <video
                            src={videoPreview}
                            controls
                            // style={{ height: '250px', width: "350px" }}
                            className="w-full h-full object-cover rounded-xl"
                        />
                    ) : (
                        <Film className="!w-[150px] !h-[150px] hover:text-[#FF4500]" />
                        // <Image
                        //     src={ReelUploadImage}
                        //     height={500}
                        //     width={500}
                        //     className="!w-[150px] !h-[150px] hover:text-[#FF4500]"
                        // />
                    )}
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="hidden"
                />
                {!videoPreview && <p className="text-lg !mt-2">Upload Reel</p>}
            </div>
        );
    };
    // const handleSubmit = async () => {
    //     try {
    //         if (!validateForm()) return;
    //         const selectedProductIds = products
    //             .filter((product) => product.selected)
    //             .map((product) => product.id);

    //         const formData = new FormData();
    //         formData.append("product_ids", JSON.stringify(selectedProductIds));
    //         formData.append("desc", description);

    //         if (thumbnailFile) {
    //             formData.append("thumbnail", thumbnailFile);
    //         }
    //         if (activeTab === "INAPP") {
    //             formData.append("source", "INAPP");
    //             if (videoFile) {
    //                 formData.append("reel", videoFile);
    //             }
    //         } else if (activeTab === "FACEBOOK") {
    //             formData.append("source", "FACEBOOK");
    //             formData.append("facebookLink", facebookLink);
    //         } else if (activeTab === "YOUTUBE") {
    //             formData.append("source", "YOUTUBE");
    //             formData.append("youtubeLink", youtubeLink);
    //         }

    //         const response = await post("/reels", formData, {
    //             headers: {
    //                 "Content-Type": "multipart/form-data",
    //             },
    //         });

    //         if (response) {
    //             _SUCCESS("Reel submitted successfully!");
    //             router.push("/seller/reels");
    //         }
    //     } catch (error: any) {
    //         _ERROR(error.response?.data?.message || "Something went wrong");
    //     }
    // };

    const handleSubmit = async () => {
        try {
            if (!validateForm()) return;

            const selectedProductIds = products
                .filter((product) => product.selected)
                .map((product) => product.id);

            const formData = new FormData();
            formData.append("product_ids", JSON.stringify(selectedProductIds));
            formData.append("desc", description);

            if (thumbnailFile) {
                formData.append("thumbnail", thumbnailFile);
            }

            if (activeTab === "INAPP") {
                formData.append("source", "INAPP");
                if (videoFile) {
                    formData.append("reel", videoFile);
                }
            } else if (activeTab === "FACEBOOK") {
                formData.append("source", "FACEBOOK");
                formData.append("facebookLink", facebookLink);
            } else if (activeTab === "YOUTUBE") {
                formData.append("source", "YOUTUBE");
                formData.append("youtubeLink", youtubeLink);
            }

            let response;
            if (mode === "edit" && reel_id) {
                response = await patch(`/reels/${reel_id}`, formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            } else {
                response = await post("/reels", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            }

            if (response) {
                _SUCCESS(mode === "edit" ? "Reel updated successfully!" : "Reel submitted successfully!");
                router.push("/seller/reels");
            }
        } catch (error: any) {
            _ERROR(error.response?.data?.message || "Something went wrong");
        }
    };

    return (
        <>
            <div className="reelDetails_sec">
                <div className='!px-3'>
                    <h3 className='heading'>
                        <Film />
                        {mode === 'add' && "Add Reel"}
                        {mode === 'edit' && "Edit Reel"}
                        {mode === 'view' && "Reel View"}
                    </h3>
                </div>

                {mode === 'view' && (
                    reelDetails ? (
                        <>
                            <div className="profile_wrap ">
                                <div className="profile_img">

                                    <FallbackImage src={reelDetails?.seller.image || profileimg.src} defaultSrc={profileimg} height={100} width={100} />
                                </div>
                                <div className="profile_info">
                                    <p className='name'>{`${reelDetails?.seller.first_name} ${reelDetails?.seller.last_name}`}</p>
                                    <p className='date'>{formatSmartDateTime(reelDetails?.seller.created_at)}</p>
                                </div>
                            </div>

                            <div className="reelDetails_wrap !px-2">
                                <div className="left">
                                    <div className='ReelsView_box'>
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
                                                        <FallbackImage src={product?.images[0]?.src} alt="thumbnail" defaultSrc={defaultImage} width={550}
                                                            height={550} />
                                                    </div>
                                                    <div className="details">
                                                        <p className='text name'>
                                                            <span className='bold'>{product.name}</span>
                                                        </p>
                                                        <div className="wrapper">
                                                            <p className='text'>
                                                                <span className='bold'>Price:</span>
                                                                <span>₹{product.mrp}</span>
                                                            </p>
                                                            <p className='text'>
                                                                <span className='bold'>Shipping:</span>
                                                                <span>₹{product.shipping}</span>
                                                            </p>
                                                            <p className='text'>
                                                                <span className='bold'>Product Code:</span>
                                                                <span>{product.sku}</span>
                                                            </p>
                                                            <p className='text'>
                                                                <span className='bold'>Category:</span>
                                                                <span>{product?.categories?.[0]?.name || "--"}</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}

                                        </div>
                                    </div>
                                </div>
                                <div className="right !m-0 ">
                                    <div className='cardbox'>
                                        <h4 className='cardhead'>Thumbnail</h4>

                                        <div className="thumbnail_img">
                                            {reelDetails?.thumbnail ?
                                                <FallbackImage src={reelDetails.thumbnail || defaultImage.src} defaultSrc={defaultImage} height={1200} width={1200} className='object-cover !w-full !h-[40vh] md:!h-full' />
                                                : (
                                                    "--"
                                                )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className='flex text-center justify-center items-center'>No Data Found</div>
                    )
                )}

                {(mode === 'add' || mode === 'edit') && (
                    <div className="min-h-screen cardbox ">
                        <div className=" !mx-auto">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="space-y-6!">
                                    {/* <div className=" rounded-2xl !p-2">
                                        <div className="flex gap-2">
                                            {tabs.map((tab) => (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => setActiveTab(tab.id)}
                                                    className={`flex-1 !py-3 !px-6 rounded-xl font-medium cursor-pointer transition-all duration-200 ${activeTab === tab.id
                                                        ? 'bg-[#FF4500] text-white shadow-lg '
                                                        : ''
                                                        }`}
                                                >
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div> */}
                                    {mode === 'add' && (
                                        <div className="rounded-2xl ">
                                            <div className="flex gap-2">
                                                {tabs.map((tab) => (
                                                    <button
                                                        key={tab.id}
                                                        onClick={() => setActiveTab(tab.id)}
                                                        className={`flex-1 !py-3 !px-6 rounded-xl font-medium cursor-pointer transition-all duration-200 ${activeTab === tab.id ? 'bg-[#FF4500] text-white shadow-lg ' : ''
                                                            }`}
                                                    >
                                                        {tab.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {activeTab === 'INAPP' && (
                                        <>
                                            <div className=''>
                                                <p className="text-xl font-semibold !mb-4 ">{mode === 'add' && "Upload Reel Video"}</p>
                                                {/* <div className='!mb-6'>
                                                    <ThumbnailUploader
                                                        thumbnailPreview={thumbnailPreview}
                                                        fileInputRef={fileInputRef as unknown as React.RefObject<HTMLInputElement>}
                                                        handleImageClick={handleImageClick}
                                                        handleImageUpload={handleImageUpload}
                                                        isCropperOpen={isCropperOpen}
                                                        currentImageToCrop={currentImageToCrop}
                                                        handleCropperClose={handleCropperClose2}
                                                        handleCropComplete={handleCropComplete}
                                                    />
                                                    {errors.thumbnail && <span className="text-red-600 text-sm mt-1">{errors.thumbnail}</span>}
                                                </div> */}

                                                {mode === 'add' && activeTab === 'INAPP' && (
                                                    <VideoUploader
                                                        videoPreview={videoPreview}
                                                        fileInputRef={videoInputRef}
                                                        handleVideoClick={handleVideoClick}
                                                        handleVideoUpload={handleVideoUpload}
                                                    />
                                                )}
                                                {errors.video && <span className="text-red-600 text-sm mt-1">{errors.video}</span>}
                                                {/* {mode === 'edit' && reelDetails?.source === 'INAPP' && (
                                                    <div className="video_wrap">
                                                        {reelDetails?.reel ? (
                                                            <video src={reelDetails.reel} controls muted />
                                                        ) : (
                                                            <p>No video available</p>
                                                        )}
                                                    </div>
                                                )} */}

                                            </div>

                                            {/* <div>
                                                <CommonTextarea
                                                    value={description}
                                                    onChange={(e) => setDescription(e.target.value)}
                                                    name="description"
                                                    label='Description'
                                                    requiredField
                                                    className="w-full rounded-2xl  focus:border-[#FF4500] focus:outline-none resize-none transition-colors"
                                                />
                                            </div> */}
                                        </>
                                    )}

                                    {activeTab === 'FACEBOOK' && (
                                        <>
                                            <div>
                                                <CommonInput
                                                    name='facebook_link'
                                                    label='Facebook link'
                                                    value={facebookLink}
                                                    // onChange={handleFacebookChange}
                                                    onChange={mode === "add" ? handleFacebookChange : undefined}
                                                    type="text"
                                                    error={errors.facebookLink !== ""}
                                                    errorMessage={errors.facebookLink}
                                                    requiredField
                                                // disable={mode === "edit"}
                                                />
                                            </div>
                                            <div className="rounded-2xl !p-6">
                                                <h3 className="text-lg font-medium !mb-4">How to get your Facebook video link:</h3>
                                                <ol className="space-y-2 ">
                                                    <li>{`1. Go to your Facebook profile or Page and open the Videos section.`}</li>
                                                    <li>{`2. Find the video you'd like to share and click on it to open.`}</li>
                                                    <li>{`3. Tap the Share button and select "Copy link", paste and copy the URL from the browser's address bar.`}</li>
                                                </ol>
                                            </div>
                                            {/* <div>
                                                <h3 className="text-lg font-medium !mb-3">Upload Thumbnail</h3>
                                                <ThumbnailUploader
                                                    thumbnailPreview={thumbnailPreview}
                                                    fileInputRef={fileInputRef as unknown as React.RefObject<HTMLInputElement>}
                                                    handleImageClick={handleImageClick}
                                                    handleImageUpload={handleImageUpload}
                                                    isCropperOpen={isCropperOpen}
                                                    currentImageToCrop={currentImageToCrop}
                                                    handleCropperClose={handleCropperClose2}
                                                    handleCropComplete={handleCropComplete}
                                                />
                                                {errors.thumbnail && <span className="text-red-600 text-base !mt-0">{errors.thumbnail}</span>}
                                            </div>

                                            <div>
                                                <div className=''>
                                                    <CommonTextarea
                                                        value={description}
                                                        onChange={(e) => setDescription(e.target.value)}
                                                        name="description"
                                                        label='Description'
                                                        requiredField
                                                        className="w-full rounded-2xl  focus:border-[#FF4500] focus:outline-none resize-none transition-colors"
                                                    />
                                                </div>
                                            </div> */}
                                        </>
                                    )}

                                    {activeTab === 'YOUTUBE' && (
                                        <>
                                            <div>
                                                <CommonInput
                                                    name='youtube_link'
                                                    label='Youtube link'
                                                    value={youtubeLink}
                                                    // onChange={handleYoutubeChange}
                                                    onChange={mode === "add" ? handleYoutubeChange : undefined}
                                                    type="text"
                                                    error={errors.youtubeLink !== ""}
                                                    errorMessage={errors.youtubeLink}
                                                    requiredField
                                                // disable={mode === "edit"}
                                                />
                                            </div>

                                            <div className="rounded-2xl !p-6">
                                                <h3 className="text-lg font-medium !mb-4">How to get your Facebook video link:</h3>
                                                <ol className="space-y-2 ">
                                                    <li>1. Open the YouTube app or go to youtube.com.</li>
                                                    <li>2. Tap the Shorts icon at the bottom (or click “Shorts” in the sidebar on desktop).</li>
                                                    <li>3. Select the Short you want to share.</li>
                                                    <li>4. Tap the Share button and choose “Copy link”, or copy the URL from the address bar.</li>
                                                </ol>
                                            </div>

                                            {/* <div>
                                                <h3 className="text-lg font-medium !mb-3">Upload Thumbnail</h3>
                                                <ThumbnailUploader
                                                    thumbnailPreview={thumbnailPreview}
                                                    fileInputRef={fileInputRef as unknown as React.RefObject<HTMLInputElement>}
                                                    handleImageClick={handleImageClick}
                                                    handleImageUpload={handleImageUpload}
                                                    isCropperOpen={isCropperOpen}
                                                    currentImageToCrop={currentImageToCrop}
                                                    handleCropperClose={handleCropperClose2}
                                                    handleCropComplete={handleCropComplete}
                                                />
                                                {errors.thumbnail && <span className="text-red-600 text-sm mt-1">{errors.thumbnail}</span>}
                                            </div>

                                            <div>
                                                <div>
                                                    <CommonTextarea
                                                        value={description}
                                                        onChange={(e) => setDescription(e.target.value)}
                                                        name="description"
                                                        label='Description'
                                                        requiredField
                                                        className="w-full rounded-2xl  focus:border-[#FF4500] focus:outline-none resize-none transition-colors"
                                                    />
                                                </div>
                                            </div> */}
                                        </>
                                    )}


                                    <div>
                                        <h3 className="text-xl font-semibold !mb-3">{mode === 'add' ? "Upload Thumbnail" : "Thumbnail"}</h3>
                                        <ThumbnailUploader
                                            thumbnailPreview={thumbnailPreview}
                                            fileInputRef={fileInputRef as unknown as React.RefObject<HTMLInputElement>}
                                            handleImageClick={handleImageClick}
                                            handleImageUpload={handleImageUpload}
                                            isCropperOpen={isCropperOpen}
                                            currentImageToCrop={currentImageToCrop}
                                            handleCropperClose={handleCropperClose2}
                                            handleCropComplete={handleCropComplete}
                                        />
                                        {errors.thumbnail && <span className="text-red-600 text-sm mt-1">{errors.thumbnail}</span>}
                                    </div>

                                    <div>
                                        <CommonTextarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            name="description"
                                            label='Description'
                                            requiredField
                                            className="w-full rounded-2xl focus:border-[#FF4500] focus:outline-none resize-none transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="!space-y-6  !w-full">
                                    <div className='!w-full'>
                                        <p className="text-xl font-semibold !mb-4">Choose Products</p>
                                        <div className="!space-y-3 !w-full max-h-[50vh] md:min-h-[100vh] overflow-scroll common_modal_scrollbar">
                                            {errors.products && (
                                                <p className="text-red-600 text-base">{errors.products}</p>
                                            )}
                                            {products.map((product, index) => {
                                                const mainImage = product.images.find((img: any) => img.main_image);
                                                const productImage = mainImage || product.images[0]
                                                return (
                                                    <div key={index}>
                                                        <div
                                                            className={`rounded-2xl !py-2 !px-2 cursor-pointer transition-all duration-200 border-2 ${product.selected
                                                                ? 'border-[#FF4500] '
                                                                : 'common_border_color'
                                                                }`}
                                                            onClick={() => toggleProductSelection(product.id)}
                                                        >
                                                            <div className="flex items-center gap-4">
                                                                <div style={{ margin: '0 auto', width: 80, height: 80, borderRadius: '12px', overflow: 'hidden' }}>
                                                                    {/* <img src={productImage?.src} height={100} width={100} /> */}
                                                                    <FallbackImage src={productImage?.src} defaultSrc={defaultImage} className='!h-[80px] !w-[80px] object-fit-cover rounded-[10%] !m-0' width={500} height={500} />
                                                                </div>
                                                                <div className="flex-1">
                                                                    <p className="font-semibold text-lg !mb-0 common_text_color">{product?.name}</p>
                                                                    <p className="text-[#FF4500] font-bold text-xl !mb-0">₹{product?.mrp}</p>
                                                                    <p className="text-sm !mb-0">
                                                                        {product.description?.split(' ').slice(0, 10).join(' ')}
                                                                        {product.description?.split(' ').length > 10 && '...'}
                                                                    </p>
                                                                </div>
                                                                <div className={`w-6 h-6 rounded-full border-2 transition-all duration-200 ${product.selected
                                                                    ? 'border-[#FF4500] bg-[#FF4500]'
                                                                    : 'border-gray-500'
                                                                    }`}>
                                                                    {product.selected && (
                                                                        <div className="w-full h-full flex items-center justify-center">
                                                                            <div className="w-2 h-2  rounded-full"></div>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                            <div className="text-center !py-10">
                                                <p className="">No more products</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="text-center !py-4 ">
                                <button className="common_btn !w-full md:!w-1/4"
                                    onClick={handleSubmit}
                                >
                                    Submit
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div >
        </>
    )
}
