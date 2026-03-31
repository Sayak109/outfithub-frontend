"use client";

import ImageUploader from '@/components/adminComponents/ImageUploader';
import CommonEditor from '@/components/CommonComponent/CommonEditor/CommonEditor';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import { post } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react'

const CreateNotification = () => {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [titleError, setTitleError] = useState('');
    const [message, setMessage] = useState('');
    const [messageError, setMessageError] = useState('');
    const [image, setImage] = useState<File | null>(null);
    const [imageError, setImageError] = useState('');
    const [imagePreview, setImagePreview] = useState<any>('');
    const [url, setUrl] = useState('');
    const [urlError, setUrlError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const handleCropperClose = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };

    const imageOnChnageHandler = (file: File, preview: any) => {
        console.log("File:", file, "Preview:", preview);
        setImageError("");

        if (!file) {
            setImage(null);
            setImagePreview(null);
            return;
        }

        if (!file.type.startsWith('image/')) {
            setImageError("Please upload a valid image file.");
            return;
        }

        if (file.size > 1 * 1024 * 1024) {
            setImageError("File size must be less than 1 MB.");
            return;
        }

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

    const handleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile) return;

        const croppedFile = new File([croppedImageBlob], pendingFile.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });

        // const newGalleryImages = [...galleryImages, croppedFile];

        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            setImage(croppedFile);
            setImagePreview(previewUrl);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };



    const handleSubmitNotification = async () => {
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
            notificationPayload.append('image', image as any);

            const res = await post(`/notification/push/send-all`, notificationPayload, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            if (res?.data?.success) {
                _SUCCESS("Notification sent successfully.");
                router.push('/admin/notification/app-notification');
                setIsLoading(false);
                setTitle('');
                setMessage('');
                setUrl('');
                setImage(null);
                setImagePreview(null);
                setTitleError('');
                setMessageError('');
                setUrlError('');
                setImageError('');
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
            <p className="heading !mb-3">Create Notification</p>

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
                    <CommonTextarea
                        name='message'
                        label='Notification Message'
                        value={message}
                        onChange={(e) => { setMessage(e.target.value); setMessageError('') }}
                        error={messageError !== ""}
                        errorMessage={messageError}
                        requiredField
                        textAreaClass='!rounded-[12px]'
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium !mt-1">Notification Image</label>
                    <div className="relative">
                        <ImageUploader
                            value={image}
                            preview={imagePreview}
                            onChange={(file: any | null, preview: string | null) => imageOnChnageHandler(file, preview)}
                            error={imageError?.length > 0}
                            errorMessage={imageError}
                        />
                    </div>
                </div>

                <div className='flex justify-end w-full !mt-4'>
                    <button className="common_btn2 !w-full lg:!w-auto" onClick={handleSubmitNotification}>
                        {isLoading ? "Sending..." : `Send Notification`}
                    </button>
                </div>
            </div>


            <CommonModal open={isCropperOpen} onClose={handleCropperClose} title='Crop Notification Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen}
                    imageUrl={currentImageToCrop}
                    onClose={handleCropperClose}
                    onCropComplete={handleCropComplete}
                    cropWidth={800}
                    cropHeight={400}
                    className='max-h-[75vh]'
                />
            </CommonModal>
        </>
    )
}

export default CreateNotification