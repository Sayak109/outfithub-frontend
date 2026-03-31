import React, { useRef, useState } from 'react';

interface ImageUploaderProps {
    value: File | null;
    preview: string | null;
    onChange: (file: File | null, preview: string | null) => void;
    label?: string;
    showXmark?: boolean;
    error?: any;
    errorMessage?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
    value,
    preview,
    onChange,
    label = 'Upload Image',
    showXmark = true,
    error,
    errorMessage
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        processFile(file);
    };

    const processFile = (file: File | undefined) => {
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => onChange(file, reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        processFile(file);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const removeImage = () => {
        onChange(null, null);
        if (inputRef.current) inputRef.current.value = "";
    };

    return (
        <div className="w-full">
            {/* <label className="block mb-1 font-medium text-gray-700">{label}</label> */}

            <div
                className={`${errorMessage ? "!border !border-red-800" : "common_border"} rounded-lg !p-4 flex items-center justify-center flex-col cursor-pointer transition-colors
            ${isDragging ? '' : 'border-gray-300 '}`}
                onClick={() => inputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                />
                {!preview ? (
                    <>
                        <i className="fa-solid fa-cloud-arrow-up text-3xl text-gray-500 mb-2" />
                        <p className="text-gray-600 text-sm text-center">Drag and drop an image or <span className="text-[#2B96D5] underline">click to browse</span></p>
                    </>
                ) : (
                    <div className="relative group">
                        <img src={preview} alt="Preview" className="max-h-48 rounded-lg border border-gray-200" />
                        {
                            showXmark &&
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeImage();
                                }}
                                className="absolute top-[-6px] right-[-6px] bg-[var(--sk-primary-color)] 
                            text-white cursor-pointer rounded-full px-1 text-sm opacity-0 group-hover:opacity-100 
                            transition-opacity w-5 h-5 flex items-center justify-center"
                                title="Remove image"
                            >
                                <i className="fa-solid fa-xmark" />
                            </button>
                        }

                    </div>
                )}
            </div>
            {errorMessage && <p className="text-[var(--sk-error-color)] text-xs !mt-1 !ml-3">{errorMessage}</p>}
        </div >
    );
};

export default ImageUploader;
