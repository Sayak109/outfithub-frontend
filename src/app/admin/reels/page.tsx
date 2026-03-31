'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useEffect, useState } from 'react';
import { formatSmartDateTime, getFacebookEmbedUrl, getYouTubeEmbedUrl } from '@/lib/common';
import { del, patch, put } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import Image from 'next/image';
import { approvalColors, approvalStatusList } from '@/lib/seed.enum';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { Info, Router, Trash2 } from 'lucide-react';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { useRouter } from 'next/navigation';
import Pagination from '@/components/adminComponents/pagination';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import defaultImage from "../../../../src/assets/images/default_image.jpg";

export default function ReelsPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <ReelsPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}


const columns = [
    { key: 'no', label: 'No' },
    { key: 'reel', label: 'Reel' },
    { key: 'thumbnail', label: 'Thumbnail' },
    { key: 'seller', label: 'Seller' },
    { key: 'status', label: 'Status' },
    { key: 'created_at', label: 'Created Date' },
    { key: 'action', label: 'Action' },
];
const ReelsPageContent = () => {
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [reels, setReels] = useState([]);
    const [reelToDelete, setReelToDelete] = useState<any>(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState<any>(false);
    const router = useRouter()
    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowsPerPage);

    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(totalData / rowsPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(totalData / rowsPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };


    const fetchReelsData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        }
        try {
            const reportData = await put("/reels/seller", payload)
            setReels(reportData.data.data.Reels)
            setTotalData(reportData.data.data.Total)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    useEffect(() => {
        fetchReelsData(currentPage, rowsPerPage, search)
    }, [search, rowsPerPage, currentPage])

    const handleStatusChange = async (
        id: number,
        statusId: string
    ) => {
        try {
            const payload = {
                approval_status_id: +statusId
            }
            const update = await patch(`/reels/seller/${id}`, payload);
            fetchReelsData(currentPage, rowsPerPage, search);
            _SUCCESS(`Status updated successfully.`);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status");
        }
    };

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
            const delReel = await del(`/reels/seller/${reelToDelete.id}`);
            if (delReel) {
                _SUCCESS('Reel deleted successfully.');
                setDeleteModalOpen(false);
                setReelToDelete(null);
                fetchReelsData(currentPage, rowsPerPage, search);
            }
        } catch (err: any) {
            _ERROR('Failed to delete reel.');
        }
    };

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Reels</h2>
                    <div className="wraper">
                        <div className='searchbar_box'>
                            <input
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                            <span className='search_btn btn'></span>
                        </div>
                    </div>
                </div>
                <div className="">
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
                    <div className="adminCard_table" >
                        <table className='table' >
                            <thead>
                                <tr className='' >
                                    {columns.map((col, index) =>
                                        <th className='' key={index}>{col.label}</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    reels && reels?.length > 0 ? reels?.map((reel: any, index: number) => (
                                        <tr key={reel?.id} className='common_border_color border-b custom-table_body_tr' >
                                            <td>
                                                {index + 1}
                                            </td>
                                            <td>
                                                {reel?.reel || reel?.youtubeLink || reel?.facebookLink ? (
                                                    <div style={{ margin: '0 auto', width: 80, height: 80, borderRadius: '12px', overflow: 'hidden' }}>
                                                        {reel.source === "YOUTUBE" && reel.youtubeLink ? (
                                                            <iframe
                                                                src={getYouTubeEmbedUrl(reel.youtubeLink)}
                                                                width={80}
                                                                height={80}
                                                                style={{
                                                                    borderRadius: '10%',
                                                                    objectFit: 'cover',
                                                                }}
                                                                title="YouTube video"
                                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                                allowFullScreen
                                                            />
                                                        ) : reel.source === "FACEBOOK" && reel.facebookLink ? (
                                                            <iframe
                                                                src={getFacebookEmbedUrl(reel.facebookLink, 80)}
                                                                width={80}
                                                                height={80}
                                                                style={{
                                                                    borderRadius: '10%',
                                                                    objectFit: 'cover',
                                                                }}
                                                                title="Facebook video"
                                                                allow="encrypted-media"
                                                                allowFullScreen
                                                            />
                                                        ) : (
                                                            reel.reel && (
                                                                <video
                                                                    src={reel.reel}
                                                                    width={100}
                                                                    height={100}
                                                                    style={{
                                                                        width: 80,
                                                                        height: 80,
                                                                        borderRadius: '10%',
                                                                        objectFit: 'cover',
                                                                    }}
                                                                    controls={true}
                                                                    muted
                                                                />
                                                            )
                                                        )}
                                                    </div>
                                                ) : (
                                                    "--"
                                                )}
                                            </td>
                                            <td>
                                                <div style={{ margin: '0 auto', width: 80, height: 80, borderRadius: '12px', overflow: 'hidden' }}>
                                                    <FallbackImage src={reel.thumbnail} defaultSrc={defaultImage} height={100} width={100} className='!h-[80px] !w-[80px] object-fit-cover rounded-[10%]' />
                                                </div>
                                            </td>
                                            <td>
                                                {`${reel?.seller?.first_name} ${reel?.seller?.last_name}` || "--"}
                                            </td>
                                            <td>
                                                <span className={`${approvalColors[reel?.approval_status?.title?.toLowerCase()]} !px-1 !py-1 rounded-full flex items-center justify-center capitalize`}>
                                                    {reel?.approval_status?.title}
                                                </span>
                                            </td>
                                            {/* < td >
                                                <select
                                                    value={reel?.approval_status.id || ""}
                                                    onChange={e => handleStatusChange(reel.id, e.target.value)}
                                                    className={`focus:outline-none rounded-full !w-[40%] ${approvalColors[reel?.approval_status.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}
                                                >
                                                    <option value="" disabled className='text-black'> Select Status </option>
                                                    {
                                                        approvalStatusList.map((status: any) => (
                                                            <option key={status.id} value={status.id} >
                                                                {status.title.charAt(0).toUpperCase() + status.title.slice(1)}
                                                            </option>
                                                        ))
                                                    }
                                                </select>
                                            </td> */}
                                            <td> {formatSmartDateTime(reel?.created_at)} </td>
                                            < td>
                                                <div className='flex items-center justify-center gap-2'>
                                                    <CustomTooltip content="Info" >
                                                        {/* <Info
                                                            className='w-5 h-5 cursor-pointer fa-solid fa-pen-to-square'
                                                            onClick={() => router.push(`/admin/reels/${reel.id}`)}
                                                        /> */}
                                                        <i className="fa-solid fa-circle-info cursor-pointer" onClick={() => router.push(`/admin/reels/${reel.id}`)}></i>
                                                    </CustomTooltip>
                                                    < CustomTooltip content="Delete">
                                                        <i
                                                            className=' cursor-pointer fa-solid fa-trash-can'
                                                            onClick={() => {
                                                                handleDeleteClick(reel);
                                                            }}
                                                        ></i>
                                                    </CustomTooltip>
                                                </div>
                                            </td>
                                        </tr>
                                    )) :
                                        <tr>
                                            <td colSpan={8} className='!text-center'>No Data Found</td>
                                        </tr>
                                }

                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalData={totalData}
                        rowPerPage={rowsPerPage}
                        handlePage={handlePage}
                        handlePrev={handlePrev}
                        handleNext={handleNext}
                        handleFirst={handleFirst}
                        handleLast={handleLast}
                        handleRowPerPage={handleRowPerPage}
                    // total={totalData}
                    />
                </div>
            </AdminLayout>
        </>
    )
}
