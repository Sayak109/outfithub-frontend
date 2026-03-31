"use client";

// import CommonEditor from '@/components/CommonComponent/CommonEditor/CommonEditor';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import { post } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import defaultImage from "../../../../assets/images/default_product_image.png";
import dynamic from 'next/dynamic';


const CommonEditor = dynamic(
    () => import('@/components/CommonComponent/CommonEditor/CommonEditor'),
    { ssr: false }
);

const CreaateEmailNotification = () => {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [titleError, setTitleError] = useState('');
    const [message, setMessage] = useState('');
    const [messageError, setMessageError] = useState('');
    const [url, setUrl] = useState('');
    const [urlError, setUrlError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [additionalImagePreviews, setAdditionalImagePreviews] = useState<string[]>([]);
    const [galleryImages, setGalleryImages] = useState<any>([]);
    const [galleryImageUploadImageError, setGalleryImageUploadImageError] = useState<any>(null);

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

            // Sync with parent
            // handleGetGalleryImages?.(newGalleryImages, newPreviews);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile2(null);
        setCurrentImageToCrop2('');
        setIsCropperOpen2(false);
    };

    const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGalleryImageUploadImageError("");
        const files = Array.from(e.target.files || []);
        console.log(files, "files");

        if (!files.length) return;

        // Reset the input so the same file can be uploaded again later
        e.target.value = "";

        const validImages: File[] = [];
        let invalidMessage = "";

        // Filter only image files
        const imageFiles = files.filter(file => file.type.startsWith("image/"));

        if (imageFiles.length === 0) {
            setGalleryImageUploadImageError("Please upload only image files.");
            // setTimeout(() => setGalleryImageUploadImageError(""), 10000);
            return;
        }

        const validateImage = (file: File): Promise<File | null> => {
            return new Promise((resolve) => {
                if (file.size > 1 * 1024 * 1024) {
                    invalidMessage = "Each image must be ≤ 1MB.";
                    return resolve(null);
                }

                const img = new Image();
                const reader = new FileReader();

                // reader.onload = (event) => {
                //     img.onload = () => {
                //         if (img.width < 1080 || img.height < 1350) {
                //             resolve(file);
                //         } else {
                //             invalidMessage = "Each image dimensions must be in 1080x1350 pixels.";
                //             resolve(null);

                //         }
                //     };
                //     img.onerror = () => resolve(null);
                //     img.src = event.target?.result as string;
                // };

                const firstFile = file;
                reader.onload = (event) => {
                    const imageUrl = event.target?.result as string;
                    setCurrentImageToCrop2(imageUrl);
                    setPendingFile2(firstFile);
                    setIsCropperOpen2(true);
                };
                reader.readAsDataURL(firstFile);

                // reader.readAsDataURL(file);
            });
        };

        Promise.all(imageFiles.map(validateImage)).then((validated) => {
            const filteredValidImages = validated.filter((img): img is File => img !== null);

            const totalImagesAfterUpload = (galleryImages?.length || 0) + filteredValidImages.length;
            if (totalImagesAfterUpload > 5) {
                setGalleryImageUploadImageError("Maximum 5 product images are allowed.");
                // setTimeout(() => setGalleryImageUploadImageError(""), 10000);
                return;
            }

            if (filteredValidImages.length === 0) {
                setGalleryImageUploadImageError(invalidMessage || "Invalid image(s) uploaded.");
                // setTimeout(() => setGalleryImageUploadImageError(""), 10000);
                return;
            }

            // Update form data
            // setFormData((prev: any) => ({
            //     ...prev,
            //     additionalImages: [...prev.additionalImages, ...filteredValidImages]
            // }));

            setGalleryImages((prev: any) => [...prev, ...filteredValidImages]);

            // Image previews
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


    const handleSubmitNotification = async () => {
        // console.log({
        //     title, message, url, galleryImages
        // }, "emailNotificationPayload")
        // return;

        try {
            if (!title?.trim()) {
                setTitleError('Title is required');
                return;
            }
            if (!message?.trim()) {
                setMessageError('Message is required');
                return;
            }
            if (!url?.trim()) {
                setUrlError('URL is required');
                return;
            }

            try {
                new URL(url);
            } catch {
                setUrlError('Please enter a valid URL');
                return;
            }


            setIsLoading(true);

            const notificationPayload = new FormData();
            notificationPayload.append('title', title);
            notificationPayload.append('body', message);
            notificationPayload.append('url', url);
            galleryImages.forEach((image: any) => {
                notificationPayload.append('images', image);
            })
            const res = await post(`/notification/email/send-all`, notificationPayload, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            if (res?.data?.success) {
                _SUCCESS("Notification sent successfully.");
                router.push('/admin/notification/email-notification');
                setIsLoading(false);
                setTitle('');
                setMessage('');
                setUrl('');
                // setImagePreview(null);
                setTitleError('');
                setMessageError('');
                setUrlError('');
                // setImageError('');
            }
        } catch (error: any) {
            _ERROR("Something went wrong. Please try again.");
            setIsLoading(false);
        } finally {
            setIsLoading(false);
        }
    }
    return (
        <>
            <p className="heading !mb-3">Create Email Notification</p>

            <div className="common_bg_color rounded-lg !p-4">
                <div className="!mb-4">
                    <CommonInput
                        name='title'
                        type='text'
                        label='Notification Title'
                        value={title}
                        onChange={(e) => { setTitle(e.target.value); setTitleError('') }}
                        error={titleError !== ""}
                        errorMessage={titleError}
                        requiredField
                        inputClass="!rounded-[12px] common_text_color"
                    />
                </div>

                <div className="!mb-4">
                    <CommonInput
                        name='url'
                        type='text'
                        label='Notification URL'
                        value={url}
                        onChange={(e) => { setUrl(e.target.value); setUrlError('') }}
                        error={urlError !== ""}
                        errorMessage={urlError}
                        requiredField
                        inputClass="!rounded-[12px] common_text_color"
                    />
                </div>

                <div className="!mb-4">
                    <CommonEditor
                        value={message}
                        onChange={(data) => setMessage(data)}
                        placeholder="Write something cool..."
                        className="!rounded-lg common_text_color common_bg_color"
                        config={{
                            toolbar: [
                                'undo', 'redo', '|',
                                'heading', '|',
                                'bold', 'italic', 'underline', '|',
                                'link',
                            ],
                        }}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium !my-2">{`Email attachment`}</label>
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
                                    <FallbackImage
                                        src={preview}
                                        alt={`Additional ${index + 1}`}
                                        className="w-full h-full object-cover"
                                        height={500}
                                        width={500}
                                        defaultSrc={defaultImage}
                                    />
                                </div>
                                {
                                    <button onClick={() => removeAdditionalImage(index)}
                                        className="absolute -top-2 -right-2 bg-[var(--sk-primary-color)] text-white rounded-full !p-[1px] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer "
                                    >
                                        <X className="!h-3 !w-3" />
                                    </button>
                                }
                            </div>
                        ))}
                    </div>
                    {galleryImageUploadImageError?.length > 0 && <p className="text-xs text-red-800 !mt-1 text-center">{galleryImageUploadImageError}</p>}
                </div>

                <div className='flex justify-end w-full !mt-4'>
                    <button className="common_btn2 !w-full lg:!w-auto" onClick={handleSubmitNotification}>
                        {isLoading ? "Sending..." : `Send Notification`}
                    </button>
                </div>
            </div>


            <CommonModal open={isCropperOpen2} onClose={handleCropperClose2} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen2}
                    imageUrl={currentImageToCrop2}
                    onClose={handleCropperClose2}
                    onCropComplete={handleMultipleCropComplete}
                    cropWidth={800}
                    cropHeight={400}
                    className='max-h-[75vh]'
                />
            </CommonModal>
        </>

    )
}

export default CreaateEmailNotification