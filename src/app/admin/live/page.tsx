'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useEffect, useState } from 'react';
import { formatSmartDateTime } from '@/lib/common';
import { del, patch, put } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import Image from 'next/image';
import { approvalColors, approvalStatusList } from '@/lib/seed.enum';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { Info } from 'lucide-react';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { useRouter } from 'next/navigation';
import Pagination from '@/components/adminComponents/pagination';
import defaultProfile from "../../../assets/images/profile.jpg"
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';







export default function LivePage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <LivePageContent />
            </RoleGuard>
        </AuthGuard>
    );
}




const columns = [
    { key: 'no', label: 'No' },
    { key: 'profile', label: 'Profile' },
    { key: 'seller', label: 'Seller' },
    { key: 'email', label: 'Email' },
    { key: 'contact', label: 'Contact' },
    { key: 'business_name', label: 'Business Name' },
    { key: 'business_tag', label: 'Business Tag' },
    { key: 'view', label: 'Views' },
    { key: 'created_at', label: 'Created Date' },
    // { key: 'action', label: 'Action' },
];
const LivePageContent = () => {
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [live, setLive] = useState([]);
    const [liveToDelete, setLiveToDelete] = useState<any>(null);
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
            const liveData = await put("/live/seller", payload)
            setLive(liveData.data.data.Lives)
            setTotalData(liveData.data.data.Total)
        } catch (error: any) {
            _ERROR(error?.response?.data?.message || "Failed to fetch live data");
        }
    }
    useEffect(() => {
        fetchReelsData(currentPage, rowsPerPage, search)
    }, [search, rowsPerPage, currentPage])

    // const handleStatusChange = async (
    //     id: number,
    //     statusId: string
    // ) => {
    //     try {
    //         const payload = {
    //             approval_status_id: +statusId
    //         }
    //         const update = await patch(`/live/seller/${id}`, payload);
    //         fetchReelsData(currentPage, rowsPerPage, search);
    //         _SUCCESS(`Status updated successfully.`);
    //     } catch (err: any) {
    //         _ERROR(err.response?.data?.message || "Failed to update status");
    //     }
    // };

    const handleDeleteClick = (reel: any) => {
        setLiveToDelete(reel);
        setDeleteModalOpen(true);
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setLiveToDelete(null);
    };

    const handleDeleteConfirm = async () => {
        if (!liveToDelete) return;
        try {
            const delLive = await del(`/live/${liveToDelete.id}`);
            if (delLive) {
                _SUCCESS('Reel deleted successfully.');
                setDeleteModalOpen(false);
                setLiveToDelete(null);
                fetchReelsData(currentPage, rowsPerPage, search);
            }
        } catch (err: any) {
            _ERROR('Failed to delete live.');
        }
    };

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Live</h2>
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
                        title="Delete Live"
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
                                    live && live?.length > 0 ? live?.map((live: any, index: number) => (
                                        <tr key={live?.id} className='common_border_color border-b custom-table_body_tr !p-4' >
                                            <td>
                                                {index + 1}
                                            </td>
                                            <td>
                                                <div style={{ borderRadius: '12px', overflow: 'hidden', position: 'relative', width: 80, height: 80, margin: '0 auto' }}>
                                                    {/* <Image
                                                        src={live.seller.image || defaultProfile.src}
                                                        alt="thumbnail"
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            borderRadius: '10%',
                                                            objectFit: 'cover',
                                                        }}
                                                        width={100}
                                                        height={100}
                                                    /> */}
                                                    <FallbackImage
                                                        src={live.seller.image || defaultProfile}
                                                        defaultSrc={defaultProfile}
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            borderRadius: '10%',
                                                            objectFit: 'cover',
                                                        }}
                                                        height={100}
                                                        width={100} />
                                                    {
                                                        live.isLive && <span
                                                            style={{
                                                                position: 'absolute',
                                                                bottom: 0,
                                                                left: 0,
                                                                width: '100%',
                                                                height: 'auto',
                                                                padding: '2px 0',
                                                                backgroundColor: 'green',
                                                                color: 'white',
                                                                fontSize: '11px',
                                                                textAlign: 'center',
                                                                lineHeight: 'normal',
                                                                fontWeight: 'bold',
                                                                borderBottomLeftRadius: '8px',
                                                                borderBottomRightRadius: '8px'
                                                            }}
                                                        >
                                                            Live
                                                        </span>
                                                    }
                                                </div>
                                            </td>
                                            <td>
                                                {`${live?.seller?.first_name} ${live?.seller?.last_name}` || "--"}
                                            </td>
                                            <td>
                                                {`${live?.seller?.email}` || "--"}
                                            </td>
                                            <td>
                                                {`${live?.seller?.phone_no}` || "--"}
                                            </td>
                                            <td>
                                                {`${live?.seller?.sellerProfile?.business_name}` || "--"}
                                            </td>
                                            <td>
                                                {`${live?.seller?.sellerProfile?.business_tag}` || "--"}
                                            </td>
                                            <td>
                                                {`${live?.views}` || "0"}
                                            </td>
                                            <td> {formatSmartDateTime(live?.created_at)} </td>
                                            {/* < td>
                                                <div className='flex flex-row justify-center gap-2'>
                                                    <CustomTooltip content="Info" >
                                                        <Info
                                                            className='w-5 h-5 text-gray-600 cursor-pointer fa-solid fa-pen-to-square'
                                                            onClick={() => router.push(`/admin/live/${live.id}`)}
                                                        />
                                                    </CustomTooltip>
                                                </div>
                                            </td> */}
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
