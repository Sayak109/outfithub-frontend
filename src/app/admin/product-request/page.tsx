"use client";

import AdminLayout from '@/components/adminComponents/AdminLayout/page'
import RoleGuard from '@/components/adminComponents/RoleGuard'
import { patch, put } from '@/lib/api';
import React, { useEffect, useState } from 'react';
import defaultImage from "../../../../src/assets/images/default_image.jpg";
import Image from 'next/image';
import { approvalColors } from '@/lib/seed.enum';
import { formatSmartDateTime } from '@/lib/common';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import Pagination from '@/components/adminComponents/pagination';
import AuthGuard from '@/components/adminComponents/AuthGuard';

const ProductRequest = () => {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']} >
                <ProductRequestPage />
            </RoleGuard>
        </AuthGuard>
    )
}

const columns = [
    { key: 'product', label: 'Product' },
    { key: 'product_code', label: 'Product Code' },
    { key: 'price', label: 'Price' },
    { key: 'shipping_charges', label: 'Shipping Charges' },
    { key: 'status', label: 'Status' },
    { key: 'created_date', label: 'Created Date' },
    { key: 'accept', label: 'Accept' },
    { key: 'reject', label: 'Reject' },
];

export default ProductRequest


const ProductRequestPage = () => {


    const [getAllProducts, setGetAllProducts] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalData, setTotalData] = useState(0);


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


    const getProducts = async () => {
        try {
            const res = await put('/product', {
                "page": currentPage,
                "rowsPerPage": rowsPerPage,
                // "status_id": 1,
                "approval_status_id": 1,
                "search": debouncedSearch
            });

            if (res?.data?.success) {
                setGetAllProducts(res?.data?.data?.Product);
                setTotalData(res?.data?.data?.Total);
                // console.log(res?.data?.data?.Product, "products");
            }
        } catch (error: any) {
            console.log(error.message)
        }
    };

    useEffect(() => {
        getProducts();
    }, [debouncedSearch, currentPage, rowsPerPage]);


    // function to fetch trial requests
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);


    const [openAcceptRejectModal, setAcceptRejectModal] = useState(false);
    const [productDetails, setProductDetails] = useState<any>(null);
    const [actionType, setActionType] = useState<any>(null);

    const handleAcceptRejectModal = (value: any, product: any) => {
        setAcceptRejectModal(true);
        setProductDetails(product);
        setActionType(value);
    };

    const updateStatusHandler = async () => {
        try {
            const res = await patch(`/product/status/${productDetails?.id}`, {
                "approval_status_id": actionType === "accept" ? 2 : 3
            });

            if (res?.data?.success) {
                _SUCCESS("Status updated successfully.");
                getProducts();
                setAcceptRejectModal(false);
            }
        } catch (error: any) {
            console.log(error);
            _ERROR(error?.response?.data?.message);
        }
    }

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Product Request</h2>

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
                                getAllProducts?.length > 0 ? getAllProducts.map((product: any) => {
                                    const images = product?.images || [];
                                    const mainImage = images.find((img: any) => img?.main_image && img?.src);
                                    const fallbackImage = images.find((img: any) => img?.src);
                                    const imageSrc = mainImage?.src || fallbackImage?.src || defaultImage;

                                    return (
                                        <tr key={product?.id}>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    <FallbackImage src={imageSrc} defaultSrc={defaultImage} />
                                                    <span>{product?.name}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span>{product?.sku !== "" ? product?.sku : "--"}</span>
                                            </td>
                                            <td>
                                                <span>{product?.mrp !== "" ? `₹${product?.mrp}` : "₹0.00"}</span>
                                            </td>
                                            <td>
                                                <span>{product?.shipping !== "" ? `₹${product?.shipping}` : "₹0.00"}</span>
                                            </td>
                                            <td>
                                                <span className={`${approvalColors[product?.approval_status?.title?.toLowerCase()]} !px-3 !py-1 rounded-full flex items-center justify-center capitalize`}>
                                                    {product?.approval_status?.title}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={` !px-3 !py-1 rounded-full flex items-center justify-center capitalize`}>
                                                    {formatSmartDateTime(product?.created_at)}
                                                </span>
                                            </td>
                                            <td>
                                                <i className="fa-solid fa-check !text-[20px] text-[var(--sk-success-color)] hover:text-[] cursor-pointer !px-[5.8px] !py-1 rounded-full flex items-center " onClick={() => handleAcceptRejectModal("accept", product)}></i>
                                            </td>
                                            <td>
                                                <i className="fa-solid fa-xmark !text-[20px] text-[var(--sk-error-color)] hover:text-[] cursor-pointer !px-[5.8px] !py-1 rounded-full flex items-center " onClick={() => handleAcceptRejectModal("reject", product)}></i>
                                            </td>
                                        </tr>
                                    );
                                }) :
                                    <tr>
                                        <td className='!text-center' colSpan={800}>No Data Found</td>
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


                {/* Accept delete Modal */}
                <CommonModal open={openAcceptRejectModal} onClose={() => setAcceptRejectModal(false)} title={`Product Request`} className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                    <div>
                        <span>
                            {actionType === "accept" && "Are you sure you want to accept this product? This change cannot be undone."}
                            {actionType === "reject" && "Are you sure you want to reject this product? This change cannot be undone."}
                        </span>
                        <div className='flex justify-end gap-2'>
                            <button className='common_btn2_active' onClick={() => setAcceptRejectModal(false)}>Cancel</button>
                            <button className='common_btn2' onClick={updateStatusHandler}>{actionType === "accept" ? "Accept" : "Reject"}</button>
                        </div>
                    </div>
                </CommonModal>
            </AdminLayout>
            {/* Accept delete Modal */}
        </>
    )
}




const FallbackImage = ({ src, defaultSrc }: { src: string, defaultSrc: any }) => {
    const [imgSrc, setImgSrc] = useState(src || defaultSrc);

    return (
        <Image
            src={imgSrc}
            alt="Product Image"
            height={50}
            width={50}
            onError={() => setImgSrc(defaultSrc)}
            className='!w-[30px] !h-[30px] rounded-full'
        />
    );
};