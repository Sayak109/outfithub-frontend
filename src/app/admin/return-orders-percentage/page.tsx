"use client";
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { put } from '@/lib/api';
import React, { useEffect, useState } from 'react';
import defaultImage from "../../../assets/images/default_product_image.png"
import Pagination from '@/components/adminComponents/pagination';

const ReturnOrderpercentage = () => {

    const columns = [
        { key: 'image', label: 'Image' },
        { key: 'seller_name', label: 'Seller Name' },
        { key: 'business_name', label: 'Business Name' },
        { key: 'total_orders', label: 'Total Orders' },
        { key: 'return_orders', label: 'Return Orders' },
        { key: 'return_order_percentage', label: 'Return Order Percentage' },
    ]

    const tabs = [
        { id: 1, name: "Highest Order" },
        { id: 0, name: "Lowest Order" },
    ];

    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowPerPage] = useState(10);
    const [allOrders, setAllOrders] = useState<any>(null);
    const [sort, setSort] = useState(1)


    const getAllReturnOrder = async () => {
        const payload = {
            "page": currentPage,
            "rowsPerPage": rowsPerPage,
            "search": debouncedSearch,
            "sort": +(sort)
        }
        try {
            const res = await put('/orders/get-seller-return-percentage', payload);
            if (res?.data?.success) {
                console.log("Attribute data:", res?.data?.data)
                setAllOrders(res?.data?.data);
            }
        } catch (error: any) {
            console.log(error)
        }
    };

    useEffect(() => {
        getAllReturnOrder();
    }, [rowsPerPage, currentPage, debouncedSearch, sort]);


    // function to fetch trial requests
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const totalPages = Math.ceil(parseInt(allOrders?.total) / rowsPerPage);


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
    // ===================================== pagination details ==================

    return (
        <>
            <>
                <div className="dashtop_part">
                    <h2 className='heading'>{`Seller wise return order(%)`}</h2>
                    <div className='wraper'>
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
                        <div className='common_bg_color common_border flex items-center gap-2 !px-1 !py-[9px]  rounded-sm w-full lg:w-auto '>
                            <select
                                className={`capitalize focus:outline-none  cursor-pointer common_bg_color w-full lg:w-auto `}
                                value={sort}
                                onChange={(e: any) => setSort(e.target.value)}
                            >
                                {tabs.map((status: any) => (
                                    <option key={status.id} value={status.id}>
                                        {status.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
                <div className="adminCard_table">
                    <table className='table'>
                        <thead>
                            <tr>
                                {columns.map((col: any) => (
                                    <th key={col.key}>{col.label}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {allOrders?.data?.length > 0 ? allOrders?.data?.map((item: any, index: number) => (
                                <tr key={index}>
                                    <td>
                                        <div className="flex items-center justify-start gap-3">
                                            <FallbackImage
                                                src={item?.business_logo}
                                                alt="return"
                                                width={400}
                                                height={400}
                                                // style={{ objectFit: "cover", borderRadius: "6px" }}
                                                defaultSrc={defaultImage}
                                                className='!w-[30px] !h-[30px] rounded-full !m-0'
                                            />
                                        </div>
                                    </td>
                                    <td>
                                        {item?.seller_name}
                                    </td>
                                    <td>{item?.business_name}</td>
                                    <td>{item?.totalOrders}</td>
                                    <td>{item?.returnedOrders}</td>
                                    <td>{item?.returnPercentage}</td>
                                </tr>
                            )) :
                                (
                                    <tr>
                                        <td colSpan={118} className="!text-center">
                                            No Data Found
                                        </td>
                                    </tr>
                                )

                            }
                        </tbody>
                    </table>
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalData={allOrders?.total}
                    rowPerPage={rowsPerPage}
                    handlePage={handlePage}
                    handlePrev={handlePrev}
                    handleNext={handleNext}
                    handleFirst={handleFirst}
                    handleLast={handleLast}
                    handleRowPerPage={handleRowPerPage}
                // total={totalData}
                />
            </>

        </>
    )
}

export default ReturnOrderpercentage