'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { formatDate, formatSmartDateTime } from '@/lib/common';
import { useEffect, useState } from 'react';
import Pagination from '@/components/adminComponents/pagination';
import { get, patch, put } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { CheckCircle, CircleX, Download, FileDown } from 'lucide-react';
import { payoutColors, payoutStatusList } from '@/lib/seed.enum';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';

export default function SellerWithdrawPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin']}>
                <SellerWithdrawPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const columns = [
    { key: 'no', label: 'No' },
    { key: 'seller', label: 'Seller' },
    { key: 'business_name', label: 'Business Name' },
    { key: 'amount', label: 'Amount' },
    { key: 'requested_date', label: 'Requested Date' },
    { key: 'paid_date', label: 'Paid Date' },
    { key: 'status', label: 'Status' },
];

const SellerWithdrawPageContent = () => {
    const [search, setSearch] = useState('');
    const [rowPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [updateModalOpen, setUpdateModalOpen] = useState(false);
    const [requestToUpdate, setRequestToUpdate] = useState<any>(null);
    const [withdrawList, setWithdrawList] = useState([]);
    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowPerPage);
    const startIdx = (currentPage - 1) * rowPerPage;
    const endIdx = startIdx + rowPerPage;
    const { theme } = useThemeContext();
    const [walletSummary, setWalletSummary] = useState<any>(null);
    const [isDownloading, setIsDownloading] = useState<boolean>(false);

    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(totalData / rowPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(totalData / rowPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const fetchWithdrawList = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        }
        try {
            const listData = await put("/wallet/withdraw-request", payload)
            setWithdrawList(listData.data.data.Requests)
            setTotalData(listData.data.data.Total)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    useEffect(() => {
        fetchWithdrawList(currentPage, rowPerPage, search)
    }, [search, rowPerPage, currentPage])

    const handleStatusChange = (request: any, status_id: string) => {
        setRequestToUpdate({ ...request, status_id });
        setUpdateModalOpen(true);
    };

    const downloadReport = async () => {
        try {
            setIsDownloading(true);
            const res = await get("/wallet/request/export");
            const fileUrl = res?.data?.data?.downloadLink;
            const fileName = res?.data?.data?.fileName;
            if (!fileUrl) {
                console.error("No download link found.");
                return;
            }

            const response = await fetch(fileUrl);
            const contentLength = response.headers.get("content-length");

            if (!response.ok || !contentLength) {
                throw new Error("Failed to fetch the file or content length missing.");
            }

            const total = parseInt(contentLength, 10);
            let loaded = 0;
            const reader = response.body!.getReader();
            const chunks: any = [];

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                if (value) {
                    chunks.push(value);
                    loaded += value.length;
                    const percent = Math.floor((loaded / total) * 100);

                    await new Promise((resolve) => setTimeout(resolve, 20));
                }
            }

            const blob = new Blob(chunks, {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `${fileName}`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

        } catch (error) {
            console.error("__Download error", error);
        } finally {
            setIsDownloading(false);
        }
    };

    const fetchWalletSummary = async () => {
        try {
            const res = await put('/wallet/admin');
            const Summary = res?.data?.data?.Summary;
            if (Summary) {
                setWalletSummary(Summary);
            }
        } catch (err) {
            _ERROR('Failed to fetch wallet summary');
        }
    };
    useEffect(() => {
        fetchWalletSummary()
    }, [])

    const handleUpdateConfirm = async () => {
        if (!requestToUpdate) return;
        try {
            const payload = {
                status_id: Number(requestToUpdate.status_id)
            };
            const updateList = await patch(`/wallet/withdraw-request/${requestToUpdate.id}`, payload);
            if (updateList) {
                _SUCCESS('Request updated successfully.');
                setUpdateModalOpen(false);
                setRequestToUpdate(null);
                fetchWithdrawList(currentPage, rowPerPage, search);
            }
        } catch (err: any) {
            _ERROR('Failed to update request.');
        }
    };

    const handleUpdateCancel = () => {
        setRequestToUpdate(null);
        setUpdateModalOpen(false);
    };


    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Payout Management</h2>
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
                <div className='form_wrap mb-0!'>
                    <div className='wraper'>
                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex items-center justify-center">
                                    <i className="fa-solid fa-coins text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.totalEarningWithCommission?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Net Earnings
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex items-center justify-center">
                                    <i className="fa-solid fa-money-bill text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.totalEarningWithoutCommission?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Net Earnings Without Commission
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex w-[32%]! justify-end mb-0!">
                            <button className="common_btn flex items-center justify-center gap-2"
                                onClick={downloadReport}
                                disabled={isDownloading}
                            >
                                <span>Export Report</span>
                                <Download className="w-5 h-5" />
                            </button>
                        </div>

                    </div >
                </div>
                <div className="" >
                    <CommonModal
                        open={updateModalOpen}
                        onClose={handleUpdateCancel}
                        title="Request Update"
                        className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
                    >
                        <div>
                            <p>
                                Are you sure you want to update the status of this withdrawal request.
                            </p>

                            <div className="flex justify-end gap-4 !mt-5">
                                <button className="common_btn2_active" onClick={handleUpdateCancel}>
                                    Cancel
                                </button>
                                <button className="common_btn2" onClick={handleUpdateConfirm}>
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </CommonModal>

                    <div className="adminCard_table" >
                        <table className="table" >
                            <thead className="" >
                                <tr>
                                    {
                                        columns.map((col: any) => (
                                            <th key={col.key} className="" >
                                                {col.label}
                                            </th>
                                        ))
                                    }
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    withdrawList && withdrawList.length > 0 ? withdrawList.map((list: any, index) => (
                                        <tr
                                            key={list.id || index}
                                            className=""
                                        >
                                            <td className="" > {index + 1} </td>
                                            <td className=''>
                                                {list?.seller?.first_name || list?.seller?.last_name
                                                    ? `${list?.seller?.first_name || ''} ${list?.seller?.last_name || ''}`.trim()
                                                    : '--'}
                                            </td>
                                            <td className=''>
                                                {list?.seller?.sellerProfile?.business_name || '--'}
                                            </td>
                                            <td className=''>
                                                ₹{list?.amount || '0.00'}
                                            </td>
                                            < td className="" > {formatSmartDateTime(list.created_at)} </td>
                                            < td className="" > {list.paid_at ? formatSmartDateTime(list.paid_at) : "--"} </td>
                                            <td className="">
                                                {list?.payout_status?.title?.toLowerCase() === "paid" ? (
                                                    <div className='flex justify-center'>
                                                        <span
                                                            className={` focus:outline-none rounded-full !w-[50%] text-center capitalize !px-2 !py-1
                                                        ${payoutColors[list?.payout_status?.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}
                                                        >
                                                            {list?.payout_status?.title}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <select
                                                        value={list?.payout_status.id || ""}
                                                        onChange={e => handleStatusChange(list, e.target.value)}
                                                        className={`focus:outline-none rounded-full !w-[50%] !h-[20%] text-center 
                                                        ${payoutColors[list?.payout_status?.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}
                                                    >
                                                        <option value="" disabled className="text-black">Select Status</option>
                                                        {payoutStatusList.map((status: any) => (
                                                            <option key={status.id} value={status.id}>
                                                                {status.value}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}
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
                    <div>
                        <Pagination
                            currentPage={currentPage}
                            totalData={totalData}
                            rowPerPage={rowPerPage}
                            handlePage={handlePage}
                            handlePrev={handlePrev}
                            handleNext={handleNext}
                            handleFirst={handleFirst}
                            handleLast={handleLast}
                            handleRowPerPage={handleRowPerPage}
                        // total={totalData}
                        />
                    </div>
                </div>
            </AdminLayout >
        </>
    )
}
