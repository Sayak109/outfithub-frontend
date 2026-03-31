"use client";

import React, { useState } from 'react';
import defaultImage from "../../../assets/images/default_product_image.png"
import { del } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { approvalColors } from '@/lib/seed.enum';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
interface ReelsCardProps {
    reels: any;
    index: number;
    onReelDeleted: (id: string) => void;
}

export const ReelsCard: React.FC<ReelsCardProps> = ({ reels, index, onReelDeleted }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const initialSrc = reels?.thumbnail || defaultImage.src;
    const [imgSrc, setImgSrc] = useState(initialSrc);
    const [reelToDelete, setReelToDelete] = useState<any>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState<any>(false);

    const router = useRouter();

    const handleDeleteClick = (reel: any) => {
        setReelToDelete(reel);
        setDeleteModalOpen(true);
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setReelToDelete(null);
    };

    const handleDeleteConfirm = async () => {
        if (!reelToDelete) return;
        try {
            const delReel = await del(`/reels/${reelToDelete.id}`);
            if (delReel) {
                _SUCCESS('Reel deleted successfully.');
                setDeleteModalOpen(false);
                setReelToDelete(null);
                onReelDeleted(reelToDelete.id);
            }
        } catch (err: any) {
            _ERROR('Failed to delete reel.');
        }
    };


    return (
        <div
            className="`cardbox rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group animate-fade-in `"
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="aspect-square relative overflow-hidden">
                {!imageLoaded && (
                    <div className="absolute inset-0 animate-pulse flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full animate-pulse"></div>
                    </div>
                )}
                <Image
                    src={imgSrc}
                    alt={reels.seller.first_name}
                    className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                    onLoad={() => setImageLoaded(true)}
                    onError={() => {
                        if (imgSrc !== defaultImage.src) {
                            setImgSrc(defaultImage.src);
                            setImageLoaded(false);
                        } else {
                            setImageLoaded(true);
                        }
                    }}
                    loading="lazy"
                    width={1200}
                    height={1200}
                />

            </div>

            <div className="!px-2 flex justify-between items-center">
                <span className={`${approvalColors[reels?.approval_status?.title?.toLowerCase()]} !mb-2 !mt-2 !px-2 !py-0.5 rounded-full capitalize`}>
                    {reels?.approval_status?.title}
                </span>
                <div className='flex justify-end items-center gap-2'>
                    < CustomTooltip content="Info" ><i className="fa-solid fa-circle-info cursor-pointer" onClick={() => router?.push(`/seller/reels/${reels?.id}`)}></i> </CustomTooltip>
                    <CustomTooltip content="Edit" >
                        <i
                            className='cursor-pointer fa-solid fa-pen-to-square'
                            onClick={() => router.push(`/seller/reels/${reels?.id}?mode=edit`)}
                        ></i>
                    </CustomTooltip>
                    < CustomTooltip content="Delete">
                        <i
                            className='cursor-pointer fa-solid fa-trash-can'
                            onClick={() => {
                                handleDeleteClick(reels);
                            }}
                        ></i>
                    </CustomTooltip>
                </div>
            </div>

            <CommonModal
                open={deleteModalOpen}
                onClose={handleDeleteCancel}
                title="Delete Reel"
                className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
            >
                <div>
                    <p>
                        {'Do you want to delete this record?'}
                    </p>
                    < div className='flex justify-end gap-4 !mt-5' >
                        <button className="common_btn2_active" onClick={handleDeleteCancel} > Cancel </button>
                        < button className="common_btn2" onClick={handleDeleteConfirm} > Delete </button>
                    </div>
                </div>
            </CommonModal>
        </div>
    );
};