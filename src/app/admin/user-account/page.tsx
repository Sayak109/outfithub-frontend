"use client";

import { del, get, patch, post, put } from "@/lib/api";
import { _ERROR, _SUCCESS } from "@/lib/toastStyles";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { buildBlockedKeywordMessage, formatSmartDateTime } from "@/lib/common";
import { useBlockedKeywords } from "@/hooks/useBlockedKeywords";
import CustomTooltip from "@/components/CommonComponent/CommonTooltip/CommonTooltip";
import Pagination from "@/components/adminComponents/pagination";
import CommonInput from "@/components/CommonComponent/CommonInput/CommonInput";
import CommonModal from "@/components/CommonComponent/CommonModal/CommonModal";
import AuthGuard from "@/components/adminComponents/AuthGuard";
import RoleGuard from "@/components/adminComponents/RoleGuard";
import { FallbackImage } from "@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import defaultImage from "../../../../src/assets/images/default_image.jpg";
import profileimg from "../../../assets/images/profile.jpg";
import { approvalColors, approvalStatusList } from "@/lib/seed.enum";




export default function UserAccountContent() {
    return (
        <AuthGuard >
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <UserAccount />
            </RoleGuard>
        </AuthGuard>
    );
}


const UserAccount = () => {

    const tab = [
        { key: 'account_deleted_users', label: 'Account Deleted Users' },
        { key: 'download_data_requests', label: 'Download Data Requests' },
    ];
    const column1 = [
        { key: 'no', label: 'No' },
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'date', label: 'Date' },
    ];
    const column2 = [
        { key: 'no', label: 'No' },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Status' },
        { key: 'date', label: 'Date' },
    ];

    const { allBlockKeywords } = useBlockedKeywords();
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [deleteModalOpen, setDeleteModalOpen] = useState<any>(false);
    const [activeTab, setActiveTab] = useState(tab[0].key);
    const [accountDeletedUsers, setAccountDeletedUsers] = useState<any>(null);
    const [dataRequestUsers, setDataRequestUsers] = useState<any>(null);
    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowsPerPage);
    const startIdx = (currentPage - 1) * rowsPerPage;
    const endIdx = startIdx + rowsPerPage;
    const router = useRouter();


    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(totalData / rowsPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(totalData / rowsPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowPerPage(Number(e.target.value));
        setCurrentPage(1);
    }

    const fetchAccountDeletedUsers = async (page: number, rowsPerPage: number) => {
        try {
            const payload = {
                page,
                rowsPerPage,
            }
            const res: any = await put("/account/deleted-users", payload)

            const request = res?.data?.data?.DelUsers;
            if (request) {
                setAccountDeletedUsers(request);
                setTotalData(res?.data?.data?.Total)
            }
        } catch (err) {
            _ERROR('Failed to fetch withdraw request.');
        }
    }

    const fetchDataRequestUsers = async (page: number, rowsPerPage: number) => {
        try {
            const payload = {
                page,
                rowsPerPage,
            }
            const res: any = await put("/account/download-request", payload)

            const transactions = res?.data?.data?.Requests;
            console.log("transactions", transactions);

            if (transactions) {
                setDataRequestUsers(transactions);
                setTotalData(res?.data?.data?.Total)
            }
        } catch (err) {
            _ERROR('Failed to fetch withdraw request.');
        }
    }
    useEffect(() => {
        fetchAccountDeletedUsers(currentPage, rowsPerPage)
        fetchDataRequestUsers(currentPage, rowsPerPage)
    }, [currentPage, rowsPerPage])

    const renderTable = () => {
        let columns: any[] = [];
        let data: any[] = [];

        if (activeTab === 'account_deleted_users') {
            columns = column1;
            data = accountDeletedUsers
        } else if (activeTab === 'download_data_requests') {
            columns = column2;
            data = dataRequestUsers
        }


        const handleStatusChange = async (
            id: number,
            statusId: string
        ) => {
            try {
                const payload = {
                    status_id: +statusId
                }
                const update = await patch(`/account/download-request/${id}`, payload);
                fetchDataRequestUsers(currentPage, rowsPerPage);
                _SUCCESS(`Status updated successfully.`,);
            } catch (err: any) {
                _ERROR(err.response?.data?.message || "Failed to update status",);
            }
        };

        return (
            <div className={`adminCard_table  !bg-transparent`} >
                <table className={` !bg-transparent`} >
                    <thead className={` !bg-transparent`}>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key} className={`!bg-transparent`}>{col.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data && data.length > 0 ? (
                            data.map((row, index) => (
                                <tr key={row.id || index}>
                                    {
                                        activeTab === 'account_deleted_users' ? (
                                            <>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {index}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="flex items-center  gap-3">
                                                        <FallbackImage src={row?.image} defaultSrc={defaultImage} height={50} width={50} className='!w-[40px] !h-[40px] !m-0 rounded-full' />
                                                        <span className='text-left common_text_color' >
                                                            {row?.first_name || row?.last_name ? `${row?.first_name || ""} ${row?.last_name || ""}`.trim() : "--"}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {row.email.replace(/_.+$/, '')}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {formatSmartDateTime(row.updated_at)}
                                                    </span>
                                                </td>

                                            </>
                                        ) : (
                                            <>
                                                <td>
                                                    {index}
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {`${row?.user_email}`}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className='common_text_color capitalize'>
                                                        {row?.approval_status?.title}
                                                    </span>
                                                </td>
                                                < td className="" >
                                                    <select
                                                        value={row?.approval_status.id || ""}
                                                        onChange={e => handleStatusChange(row.id, e.target.value)}
                                                        className={`focus:outline-none rounded-full !w-[60%] ${approvalColors[row?.approval_status.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`
                                                        }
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
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {formatSmartDateTime(row?.created_at)}
                                                    </span>
                                                </td>
                                            </>
                                        )
                                    }
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length} className="!text-center">
                                    No Data Found
                                </td>
                            </tr>
                        )}
                    </tbody>

                </table>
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
            </div >
        );
    };

    return (
        <>
            <div className="">
                <div className="mt-6">
                    <div className="flex mb-1! border-b border-[#FF4500]">
                        <button onClick={() => setActiveTab("account_deleted_users")}
                            className={`nice_btn ${activeTab === "account_deleted_users" ? "active" : ""}`}
                        >
                            Account Deleted Users
                        </button>
                        <button onClick={() => setActiveTab("download_data_requests")}
                            className={`nice_btn ${activeTab === "download_data_requests" ? "active" : ""}`}
                        >
                            Download Data Requests
                        </button>
                    </div>
                    {renderTable()}
                </div>
            </div>
        </>
    )
}
