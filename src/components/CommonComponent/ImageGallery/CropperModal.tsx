import React, { useState, useRef, useCallback } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { X, Check, RotateCcw } from 'lucide-react';
import CommonModal from '../CommonModal/CommonModal';

interface CropperModalProps {
    isOpen: boolean;
    imageUrl: string;
    onClose: () => void;
    onCropComplete: (croppedImageBlob: Blob) => void;
    cropWidth: number;
    cropHeight: number;
    className?: string
}

const CropperModal: React.FC<CropperModalProps> = ({
    isOpen,
    imageUrl,
    onClose,
    onCropComplete,
    cropWidth,
    cropHeight,
    className = ""
}) => {
    const [crop, setCrop] = useState<Crop>();
    const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
    const imgRef = useRef<HTMLImageElement>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const aspect = cropWidth / cropHeight;

    const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
        const { width, height } = e.currentTarget;
        const initialCrop = centerCrop(
            makeAspectCrop(
                {
                    unit: '%',
                    width: 90,
                },
                aspect,
                width,
                height
            ),
            width,
            height
        );
        setCrop(initialCrop);
    }, [aspect]);

    const getCroppedImg = useCallback(async (): Promise<Blob | null> => {
        if (!completedCrop || !imgRef.current) return null;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        const image = imgRef.current;
        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;

        canvas.width = cropWidth;
        canvas.height = cropHeight;

        ctx.drawImage(
            image,
            completedCrop.x * scaleX,
            completedCrop.y * scaleY,
            completedCrop.width * scaleX,
            completedCrop.height * scaleY,
            0,
            0,
            cropWidth,
            cropHeight
        );

        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                resolve(blob);
            }, 'image/jpeg', 0.9);
        });
    }, [completedCrop, cropWidth, cropHeight]);

    const handleCropComplete = async () => {
        if (!completedCrop) return;

        setIsProcessing(true);
        try {
            const croppedBlob = await getCroppedImg();
            if (croppedBlob) {
                onCropComplete(croppedBlob);
                onClose();
            }
        } catch (error) {
            console.error('Error cropping image:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReset = () => {
        if (imgRef.current) {
            const { width, height } = imgRef.current;
            const initialCrop = centerCrop(
                makeAspectCrop(
                    {
                        unit: '%',
                        width: 90,
                    },
                    aspect,
                    width,
                    height
                ),
                width,
                height
            );
            setCrop(initialCrop);
        }
    };

    if (!isOpen) return null;

    return (

        <div className={``}>
            {/* Cropper Area */}
            <div className={`!p-2 overflow-auto ${className}`}>
                <div className="flex justify-center">
                    <ReactCrop
                        crop={crop}
                        onChange={(c) => setCrop(c)}
                        onComplete={(c) => setCompletedCrop(c)}
                        aspect={aspect}
                        minWidth={100}
                        minHeight={100}
                        className="max-w-full"
                    >
                        <img
                            ref={imgRef}
                            src={imageUrl}
                            alt="Crop preview"
                            onLoad={onImageLoad}
                            className="max-w-full max-h-[50vh] object-contain"
                        />
                    </ReactCrop>
                </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between !p-2 ">
                <button
                    onClick={handleReset}
                    className="flex items-center gap-2 !px-2 !py-[5px] cursor-pointer  text-white common_border cursor_pointer bg-[var(--sk-secondary-color)]  rounded-lg transition-colors duration-200"
                    disabled={isProcessing}
                >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                </button>

                <div className="flex items-center gap-3">
                    <button
                        onClick={onClose}
                        className="common_btn2_active !px-3 !py-1"
                        disabled={isProcessing}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCropComplete}
                        disabled={!completedCrop || isProcessing}
                        className="flex items-center gap-2 common_btn2 !px-2 !py-1 disabled:!bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                        <Check className="w-4 h-4" />
                        {isProcessing ? 'Processing...' : 'Apply Crop'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CropperModal;