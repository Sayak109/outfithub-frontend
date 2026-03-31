"use client";

import AdminLayout from '@/components/adminComponents/AdminLayout/page'
import AuthGuard from '@/components/adminComponents/AuthGuard'
import Pagination from '@/components/adminComponents/pagination';
import ToggleSetting from '@/components/adminComponents/ToggleSetting';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { del, patch, put } from '@/lib/api'
import { formatSmartDateTime } from '@/lib/common';
import { _SUCCESS } from '@/lib/toastStyles';
import Link from 'next/link';
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'


const AdminDynamicPages = () => {
    return (
        <AuthGuard>
            <Admnpages />
        </AuthGuard>
    )
}



const Admnpages = () => {
    const router = useRouter();

    const columns = [
        { key: 'title', label: 'Tiitle' },
        { key: 'slug', label: 'Slug' },
        { key: 'active', label: 'Active' },
        { key: 'created_at', label: 'Created Date' },
        { key: 'action', label: 'Action' }
    ]

    const [allPages, setAllPages] = useState<any>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowPerPage] = useState(10);
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
    const [selectedPage, setSelectedPage] = useState<any>(null);
    const getPages = async () => {
        const payload = {
            "page": currentPage,
            "rowsPerPage": rowsPerPage,
            "search": debouncedSearch
        }
        try {
            const res = await put(`/page`, payload);
            if (res.data.success) {
                setAllPages(res?.data?.data);
            }
        } catch (error: any) {
            console.log(error)
        }
    };

    useEffect(() => {
        getPages();
    }, [rowsPerPage, currentPage, debouncedSearch]);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const totalPages = Math.ceil(parseInt(allPages?.total) / rowsPerPage);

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


    // delete handler
    const deleteModalOpenHandler = (page: any) => {
        setSelectedPage(page);
        setOpenDeleteModal(true);
    };

    const deleteMdoalClosehandler = () => {
        setSelectedPage(null);
        setOpenDeleteModal(false);
    };

    const deletePagehandler = async () => {
        try {
            const res = await del(`/page/${selectedPage?.id}`);
            if (res?.data?.success) {
                _SUCCESS(res?.data?.message || "Page deleted successfully.");
                getPages();
                deleteMdoalClosehandler();
            }
        } catch (error) {
            console.log(error);
        }
    };


    const handleToggle = async (page: any) => {
        try {
            const payload = { isActive: page.isActive };
            const res = await patch(`/page/${page.id}`, payload);

            if (res?.data?.success) {
                _SUCCESS(res?.data?.message || "Page updated successfully.");

                // update UI instantly
                setAllPages((prev: any) => ({
                    ...prev,
                    data: prev.data.map((p: any) =>
                        p.id === page.id ? { ...p, isActive: page.isActive } : p
                    ),
                }));
            }
        } catch (error) {
            console.log(error);
        }
    };







    return (
        <AdminLayout>
            <div className="dashtop_part">
                <h2 className='heading'>{`Pages`}</h2>

                <div className='wraper'>

                    <button onClick={() => router.push("/admin/pages/addedit")} className=' common_btn2'>
                        <i className="fa-solid fa-plus"></i>
                        {`Add Page`}
                    </button>

                    <div className='searchbar_box'>
                        <input
                            type='search'
                            placeholder='Search here'
                            value={searchTerm}
                            onChange={(e: any) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                        <span className='search_btn btn'></span>
                    </div>
                </div>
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
                            allPages?.data?.length > 0 ? allPages?.data?.map((page: any, index: number) => (
                                <tr key={page?.id}>
                                    <td>
                                        {page?.title}
                                    </td>
                                    <td>
                                        <Link href={page?.slug === "home" ? "/" : page?.slug === "explore" ? "/explore" : page?.slug === "search" ? "/search" : `/page/${page?.slug}`} target='_blank' className="flex gap-2 items-center justify-center">
                                            <div className="flex gap-2 items-center justify-left">
                                                <span>{page?.slug}</span>
                                                <i className="fa-solid fa-arrow-up-right-from-square common_link_color text-[12px]"></i>
                                            </div>
                                        </Link>
                                    </td>
                                    <td>
                                        {
                                            !["home", "explore", "search", "privacy-policy", "terms-of-service", "about-us", "account-data-policy"].includes(page?.slug) ? (
                                                <div className=' flex justify-center'>
                                                    <ToggleSetting
                                                        description=""
                                                        enabled={page?.isActive}
                                                        onToggle={(newState: boolean) =>
                                                            handleToggle({ ...page, isActive: newState })
                                                        }
                                                        id={page?.id}
                                                    />
                                                </div>
                                            ) : ""
                                        }

                                    </td>
                                    <td>
                                        {formatSmartDateTime(page?.created_at)}
                                    </td>
                                    <td>
                                        <div className="flex gap-2 justify-center">
                                            <>
                                                <CustomTooltip content="Edit">
                                                    <i
                                                        className="cursor-pointer fa-solid fa-pen-to-square"
                                                        onClick={() => router.push(`/admin/pages/addedit?slug=${page?.slug}&id=${page?.id}`)}
                                                    ></i>
                                                </CustomTooltip>


                                                <CustomTooltip content={!["home", "explore", "search", "privacy-policy", "terms-of-service", "about-us", "account-data-policy"].includes(page?.slug) ? "Delete" : "Can't delete default page"}>
                                                    {
                                                        !["home", "explore", "search", "privacy-policy", "terms-of-service", "about-us", "account-data-policy"].includes(page?.slug) ? (
                                                            <>
                                                                <i
                                                                    className={`fa-solid fa-trash-can cursor-pointer `}
                                                                    onClick={() => deleteModalOpenHandler(page)}
                                                                ></i>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <i
                                                                    className={`fa-solid fa-trash-can cursor-pointer !text-gray-400`}
                                                                // onClick={() => deleteModalOpenHandler(page)}
                                                                ></i>
                                                            </>
                                                        )
                                                    }

                                                </CustomTooltip>
                                                {/* { && (
                                                   
                                                )} */}

                                            </>
                                        </div>
                                    </td>
                                </tr>
                            )) :
                                <tr className='text-center'>
                                    <td colSpan={5}>No Data Found</td>
                                </tr>
                        }
                    </tbody>
                </table>
            </div>
            <Pagination
                currentPage={currentPage}
                totalData={allPages?.total}
                rowPerPage={rowsPerPage}
                handlePage={handlePage}
                handlePrev={handlePrev}
                handleNext={handleNext}
                handleFirst={handleFirst}
                handleLast={handleLast}
                handleRowPerPage={handleRowPerPage}
            // total={totalData}
            />

            {/* Delete modal */}
            <CommonModal
                open={openDeleteModal}
                onClose={() => setOpenDeleteModal(false)}
                title="Delete Page"
                className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
            >
                <div>
                    <p>
                        {`Page Name: ${selectedPage?.title}`}
                    </p>
                    <p>
                        {'Are you sure you want to delete this page? This action cannot be undone.'}
                    </p>
                    <div className='flex justify-end gap-4 !mt-5'>
                        <button className="common_btn2_active" onClick={() => setOpenDeleteModal(false)}>Cancel</button>
                        <button className="common_btn2" onClick={deletePagehandler}>Delete</button>
                    </div>
                </div>
            </CommonModal>
            {/* Delete modal */}

        </AdminLayout >
    )
}




export default AdminDynamicPages