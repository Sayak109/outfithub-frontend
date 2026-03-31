"use client";
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import { put } from '@/lib/api';
import React, { useEffect, useState } from 'react';
import defaultImage from "../../../../assets/images/default_product_image.png";
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import Pagination from '@/components/adminComponents/pagination';
import { formatSmartDateTime } from '@/lib/common';
import Link from 'next/link';
import { useRouter } from 'next/navigation';



const AppNotificationPage = () => {
    return (
        <AuthGuard>
            <EmailNotification />
        </AuthGuard>
    )
}


const EmailNotification = () => {

    const router = useRouter();

    const columns = [
        { key: 'image', label: 'Image' },
        { key: 'title', label: 'title' },
        // { key: 'body', label: 'Body' },
        { key: 'url', label: 'URL' },
        { key: 'created_at', label: 'Created Date' },
    ];

    const [allNotification, setAllNotification] = useState<any | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowPerPage] = useState(10);

    const getAllNotificationList = async () => {
        const payload = {
            "page": currentPage,
            "rowsPerPage": rowsPerPage,
            "type": "EMAIL"// "EMAIL"
        }
        try {
            const res = await put('/notification/list', payload);
            if (res?.data?.success) {
                console.log("Attribute data:", res?.data?.data)
                setAllNotification(res?.data?.data);
            }
        } catch (error) {

        }
    };

    useEffect(() => {
        getAllNotificationList();
    }, [rowsPerPage, currentPage]);

    const totalPages = Math.ceil(parseInt(allNotification?.Total) / rowsPerPage);
    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, totalPages));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(totalPages);
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowPerPage(Number(e.target.value));
        setCurrentPage(1);
    };


    return (
        <div>
            <AdminLayout>
                <div className="dashtop_part">
                    <p className="heading !mb-1">Email Notification</p>
                    <button className="common_btn2" onClick={() => router?.push("/admin/notification/create-email-notification")}>
                        <i className="fa-solid fa-plus"></i>
                        {`Create Notification`}
                    </button>
                </div>

                <div className="adminCard_table">
                    <table className='table'>
                        <thead>
                            <tr className=''>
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
                                allNotification?.Notifications?.length > 0 ?
                                    allNotification?.Notifications?.map((item: any, index: number) => (
                                        <tr key={index}>
                                            <td>
                                                <FallbackImage
                                                    src={item?.image}
                                                    alt={item?.title}
                                                    className="!w-[30px] !h-[30px] object-cover !m-0 rounded-lg"
                                                    defaultSrc={defaultImage}
                                                    height={250}
                                                    width={250}
                                                />
                                            </td>
                                            <td>{item?.title}</td>
                                            {/* <td>{item?.body}</td> */}
                                            <td>
                                                <Link href={item?.url !== null && item?.url !== undefined && item?.url !== "" ? item?.url : "#"} target='_blank' className="flex gap-2 items-center justify-center">
                                                    <div className="flex gap-2 items-center justify-left">
                                                        <span> {item?.url}</span>
                                                        {item?.url !== null && item?.url !== undefined && item?.url !== "" && <i className="fa-solid fa-arrow-up-right-from-square common_link_color text-[12px]"></i>}
                                                    </div>
                                                </Link>
                                            </td>
                                            <td>{formatSmartDateTime(item?.created_at)}</td>
                                        </tr>
                                    )) :
                                    <tr>
                                        <td colSpan={100} className="!text-center">
                                            No Data Found
                                        </td>
                                    </tr>
                            }
                        </tbody>
                    </table>
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalData={allNotification?.Total}
                    rowPerPage={rowsPerPage}
                    handlePage={handlePage}
                    handlePrev={handlePrev}
                    handleNext={handleNext}
                    handleFirst={handleFirst}
                    handleLast={handleLast}
                    handleRowPerPage={handleRowPerPage}
                // total={totalData}
                />
            </AdminLayout>
        </div>
    )
}

export default AppNotificationPage