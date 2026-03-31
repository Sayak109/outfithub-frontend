import React, { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import CropperModal from './CropperModal';
import CommonModal from '../CommonModal/CommonModal';
import { del } from '@/lib/api';
import { _SUCCESS } from '@/lib/toastStyles';
import defaultImage from "../../../assets/images/default_product_image.png";
import { FallbackImage } from '../CommonImageErrorHandler/ImageErrorhandler';

interface ImageGalleryProps {
    cropWidth?: number;
    cropHeight?: number;
    maxImages?: number;
    minImages?: number;
    handleGetGalleryImages?: any;
    allGalleryImages?: any;
    allGalleryPreviews?: any;
    handleGetImageDetails?: any;
    getSingleProductDetails?: any;
    error?: any;
    errorMessage?: string;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({
    cropWidth = 1080,
    cropHeight = 1350,
    maxImages = 6,
    minImages = 2,
    handleGetGalleryImages,
    allGalleryImages,
    allGalleryPreviews,
    handleGetImageDetails,
    getSingleProductDetails,
    error,
    errorMessage
}) => {
    const [additionalImagePreviews, setAdditionalImagePreviews] = useState<string[]>([]);
    const [galleryImages, setGalleryImages] = useState<File[] | any>([]);
    const [galleryImageUploadImageError, setGalleryImageUploadImageError] = useState<string>('');

    const [deleteIndex, setDeleteIndex] = useState(0);

    useEffect(() => {
        if (allGalleryImages) setGalleryImages(allGalleryImages);
    }, [allGalleryImages]);

    useEffect(() => {
        if (allGalleryPreviews) setAdditionalImagePreviews(allGalleryPreviews);
    }, [allGalleryPreviews]);


    // Cropper modal states
    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const validateFileSize = (file: File): boolean => {
        if (file.size > 1 * 1024 * 1024) { // 5MB limit for initial upload
            setGalleryImageUploadImageError("Each image must be ≤ 1MB.");
            return false;
        }
        return true;
    };

    const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGalleryImageUploadImageError("");
        const files = Array.from(e.target.files || []);

        if (files.length === 0) return;

        // Filter only image files
        const imageFiles = files.filter(file => file.type.startsWith("image/"));

        if (imageFiles.length === 0) {
            setGalleryImageUploadImageError("Please upload only image files.");
            return;
        }

        // Check total images limit
        const totalImagesAfterUpload = galleryImages.length + imageFiles.length;
        if (totalImagesAfterUpload > maxImages) {
            setGalleryImageUploadImageError(`Maximum ${maxImages} product images are allowed.`);
            return;
        }

        // Process first image (for simplicity, processing one at a time)
        const firstFile = imageFiles[0];

        if (!validateFileSize(firstFile)) {
            return;
        }

        // Create preview URL and open cropper
        const reader = new FileReader();
        reader.onload = (event) => {
            const imageUrl = event.target?.result as string;
            setCurrentImageToCrop(imageUrl);
            setPendingFile(firstFile);
            setIsCropperOpen(true);
        };
        reader.readAsDataURL(firstFile);

        // Clear the input
        e.target.value = '';
    };

    // const handleCropComplete = (croppedImageBlob: Blob) => {
    //     if (!pendingFile) return;

    //     // Create a new File from the cropped blob
    //     const croppedFile = new File([croppedImageBlob], pendingFile.name, {
    //         type: 'image/jpeg',
    //         lastModified: Date.now(),
    //     });

    //     // Add to gallery images
    //     setGalleryImages((prev: any) => [...prev, croppedFile]);
    //     handleGetGalleryImages([...galleryImages, croppedFile]);

    //     // Create preview URL
    //     const reader = new FileReader();
    //     reader.onload = (e) => {
    //         setAdditionalImagePreviews(prev => [...prev, e.target?.result as string]);
    //     };
    //     reader.readAsDataURL(croppedFile);

    //     // Clean up
    //     setPendingFile(null);
    //     setCurrentImageToCrop('');
    // };



    const handleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile) return;

        const croppedFile = new File([croppedImageBlob], pendingFile.name, {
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
            handleGetGalleryImages?.(newGalleryImages, newPreviews);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };





    const handleCropperClose = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };

    // const removeImage = (index: number) => {
    //     setAdditionalImagePreviews(prev => prev.filter((_, i) => i !== index));
    //     setGalleryImages((prev: any) => prev.filter((_: any, i: any) => i !== index));
    //     setGalleryImageUploadImageError('');
    // };
    // console.log(additionalImagePreviews, "additionalImagePreviews")

    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const handleDeleteClose = () => setIsDeleteOpen(false);
    const [deleteImageId, setDeleteImageId] = useState<any>(null);
    const [isImageId, setIsImageId] = useState<any>(false);
    const deleteImagehandler = (index: number) => {
        const DeleteImages = galleryImages.find((_: any, i: any) => i === index);
        setIsDeleteOpen(true);
        if (DeleteImages?.id) {
            setDeleteImageId(DeleteImages?.id);
            setIsImageId(true);
        } else {
            setDeleteImageId(index);
            setIsImageId(false);
        }
    }
    const removeImage = async () => {
        if (deleteImageId && deleteImageId !== null && isImageId) {
            try {
                const res = await del(`/seller-product/image/${deleteImageId}`);
                if (res?.data?.success) {
                    _SUCCESS("Image removed successfully");
                    getSingleProductDetails();
                    setIsDeleteOpen(false);
                }
            } catch (error) {
                console.log(error);
            }
        } else {
            const updatedImages = galleryImages.filter((_: any, i: any) => i != deleteImageId);
            const updatedPreviews = additionalImagePreviews.filter((_, i) => i != deleteImageId);
            setGalleryImages(updatedImages);
            setAdditionalImagePreviews(updatedPreviews);
            setGalleryImageUploadImageError('');
            handleGetGalleryImages?.(updatedImages, updatedPreviews);
            _SUCCESS("Image removed successfully");
            setIsDeleteOpen(false);
        }
    };



    return (
        <div className="" >
            {/* Upload Area */}
            <div className="flex w-full !p-4">
                <div className={`relative w-full border-2 border-dashed common_border_color flex flex-col items-center justify-center cursor-pointer h-56 rounded-lg transition-all duration-300 ${error && errorMessage && "!border-[var(--sk-error-color)]"}`}>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleAdditionalImageChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <i className="fa-solid fa-cloud-arrow-up text-[50px] !mb-4"></i>
                    {/* <Upload className="w-16 h-16 !mb-4" /> */}
                    <div className="">
                        Upload Files (max {maxImages})
                    </div>
                    <div className=" ">
                        Minimum Upload {minImages} Images
                    </div>
                    <div className="">
                        Images will be cropped to {cropWidth}×{cropHeight}
                    </div>
                    {galleryImageUploadImageError && (
                        <p className=" text-[var(--sk-error-color)] mt-2 text-center ">
                            {galleryImageUploadImageError}
                        </p>
                    )}
                </div>
            </div>
            {
                error && <p className='text-center text-[var(--sk-error-color)]'>{errorMessage}</p>
            }

            {/* Image Previews */}
            {additionalImagePreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 !p-4">
                    {additionalImagePreviews.map((preview: any, index) => (
                        <div key={index} className="relative group">
                            <div className="aspect-[4/5] rounded-xl overflow-hidden shadow-md">
                                {/* <img
                                    src={preview}
                                    alt={`Preview ${index + 1}`}
                                    className="w-full h-full object-cover"
                                /> */}
                                <FallbackImage
                                    src={preview}
                                    alt={`Preview ${index + 1}`}
                                    className="w-full h-full object-cover"
                                    defaultSrc={defaultImage}
                                    height={1080}
                                    width={1080}
                                />
                            </div>
                            <button
                                // onClick={() => deleteActionHandler(preview?.id ? preview?.id : index, preview?.id ? true : false)}
                                // onClick={() => removeImage(index)}
                                onClick={() => deleteImagehandler(index)}
                                className="w-[20px] h-[20px] border-[3px] common_border_color absolute top-2 right-2 flex justify-center items-center cursor-pointer bg-white  rounded-full opacity-1 group-hover:opacity-100 transition-opacity duration-200"
                            >
                                {/* <i className="fa-solid fa-trash-can !text-white text-[70%]"></i> */}
                                <div className='w-[10px] h-[3px] bg-black' ></div>
                            </button>
                            {/* <div className="absolute bottom-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                                {cropWidth}×{cropHeight}
                            </div> */}
                        </div>
                    ))}
                </div>
            )}

            {/* Gallery Info */}
            {galleryImages.length > 0 && (
                <div className="!px-4">
                    <div className="flex items-center justify-between !p-3 rounded-lg">
                        <span>
                            {galleryImages.length} of {maxImages} images uploaded
                        </span>
                        {galleryImages.length < minImages && (
                            <span className="text-orange-600 font-medium">
                                Upload {minImages - galleryImages.length} more images
                            </span>
                        )}
                        {galleryImages.length >= minImages && (
                            <span className="text-green-600 font-medium">✓ Minimum requirement met</span>
                        )}
                    </div>
                </div>
            )}

            {/* Cropper Modal */}
            <CommonModal open={isCropperOpen} onClose={handleCropperClose} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen}
                    imageUrl={currentImageToCrop}
                    onClose={handleCropperClose}
                    onCropComplete={handleCropComplete}
                    cropWidth={cropWidth}
                    cropHeight={cropHeight}
                />
            </CommonModal>


            <CommonModal open={isDeleteOpen} onClose={handleDeleteClose} title='Delete Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div>
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm mt-1">Are you sure you want to delete this image?</p>
                        </div>
                    </div>
                    <div className='flex justify-end'>
                        <button className="common_btn2" onClick={removeImage}>
                            Delete
                        </button>
                    </div>
                </div>
            </CommonModal>

        </div>
    );
};

export default ImageGallery;