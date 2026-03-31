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
    { key: 'customer', label: 'Customer' },
    { key: 'ratings', label: 'Ratings' },
    { key: 'desc', label: 'Description' },
    { key: 'status', label: 'Status' },
    { key: 'created_at', label: 'Created Date' },
    { key: 'action', label: 'Action' },
];
const ReelsPageContent = () => {
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [reviews, setReviews] = useState([]);
    const [reviewToDelete, setReviewToDelete] = useState<any>(null);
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
            const reportData = await put("/feedback", payload)
            setReviews(reportData.data.data.Feedback)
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

    const handleDeleteClick = (review: any) => {
        setReviewToDelete(review);
        setDeleteModalOpen(true);
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setReviewToDelete(null);
    };

    const handleDeleteConfirm = async () => {
        if (!reviewToDelete) return;
        try {
            const delReview = await del(`/feedback/${reviewToDelete.id}`);
            if (delReview) {
                _SUCCESS('Review deleted successfully.');
                setDeleteModalOpen(false);
                setReviewToDelete(null);
                fetchReelsData(currentPage, rowsPerPage, search);
            }
        } catch (err: any) {
            _ERROR('Failed to delete review.');
        }
    };

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Product reviews</h2>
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
                        title="Delete Review"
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
                                    reviews && reviews?.length > 0 ? reviews?.map((review: any, index: number) => (
                                        <tr key={index} className='common_border_color border-b custom-table_body_tr' >
                                            <td>
                                                {index + 1}
                                            </td>
                                            <td key={index}>{review?.user?.first_name || review?.user?.last_name ? `${review?.user?.first_name || ""} ${review?.user?.last_name || ""}`.trim() : "--"}</td>
                                            <td>{review?.ratings}</td>
                                            {/* <td>{review?.description}</td> */}
                                            <td>
                                                {review?.description?.split(" ").slice(0, 10).join(" ") + (review?.description?.split(" ").length > 10 ? "..." : "")}
                                            </td>
                                            <td>
                                                <span className={`${approvalColors[review?.approval_status?.title?.toLowerCase()]} !px-1 !py-1 rounded-full flex items-center justify-center capitalize`}>
                                                    {review?.approval_status?.title}
                                                </span>
                                            </td>
                                            <td> {formatSmartDateTime(review?.created_at)} </td>
                                            < td>
                                                <div className='flex items-center justify-center gap-2'>
                                                    <CustomTooltip content="Info" >
                                                        <i className="fa-solid fa-circle-info cursor-pointer" onClick={() => router.push(`/admin/product-review/${review.id}`)}></i>
                                                    </CustomTooltip>
                                                    < CustomTooltip content="Delete" >
                                                        <i
                                                            className=' cursor-pointer fa-solid fa-trash-can'
                                                            onClick={() => {
                                                                handleDeleteClick(review);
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
