'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import Pagination from '@/components/adminComponents/pagination';
import RoleGuard from '@/components/adminComponents/RoleGuard';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { put } from '@/lib/api';
import React, { useEffect, useState } from 'react';
import defaultImage from "../../../assets/images/default_product_image.png"
import { formatSmartDateTime } from '@/lib/common';
import { OrderStatusColors } from '@/lib/seed.enum';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination as SwiperPagination, Thumbs, FreeMode } from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import { set } from 'date-fns';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';

export default function OrderReturnPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <ReturnOrderPage />
            </RoleGuard>
        </AuthGuard>
    );
}

const columns = [
    { key: 'image', label: 'Image' },
    { key: 'product_name', label: 'Product Name' },
    { key: 'order_item_id', label: 'Item ID' },
    { key: 'order_id', label: 'Order ID' },
    { key: 'requested_date', label: 'Date' },
    { key: 'user', label: 'User' },
    { key: 'seller', label: 'Seller' },
    { key: 'payment_id', label: 'Payment ID' },
    { key: 'status', label: 'Status' },
    { key: 'action', label: 'Action' },
]

const tabs = [
    { id: 0, name: "All" },
    { id: 13, name: "Rreturn Pending" },
    { id: 11, name: "Return Processing" },
    { id: 10, name: "Returned" },
    { id: 14, name: "Rreturn Rejected" },
];



const ReturnOrderPage = () => {
    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowPerPage] = useState(10);
    // const { allBlockKeywords } = useBlockedKeywords();
    const [allOrders, setAllOrders] = useState<any>(null);
    const [statusValue, setStatusValue] = useState(0);
    const getAllReturnOrder = async () => {
        const payload = {
            "page": currentPage,
            "rowsPerPage": rowsPerPage,
            // "search": debouncedSearch,
            "status": +(statusValue)
        }
        try {
            const res = await put('/orders/get-return-orders', payload);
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
    }, [rowsPerPage, currentPage, debouncedSearch, statusValue]);


    // function to fetch trial requests
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const totalPages = Math.ceil(parseInt(allOrders?.totalCount) / rowsPerPage);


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



    // details modal configuration
    const [openDetailsModal, setOpenDetailsModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const handleOpenDetailsModal = (order: any) => {
        setSelectedOrder(order);
        setOpenDetailsModal(true);
    };
    const handleCloseDetailsModal = () => {
        setSelectedOrder(null);
        setOpenDetailsModal(false);
    };

    // =========================================return order accept modal ============================================
    const [isReturnAcceptModalOpen, setIsReturnAcceptModalOpen] = useState(false);
    const handleOpenReturnAcceptModal = () => {
        setIsReturnAcceptModalOpen(true);
    };
    const handleCloseReturnAcceptModal = () => {
        setIsReturnAcceptModalOpen(false);
    };

    const handleSubmitReturnAccept = async () => {
        const payload = {
            "id": selectedOrder?.id,
            "status_id": 11,
            "note": ""
        };

        try {
            const res = await put(`/orders/update-return-orders`, payload);
            if (res?.data?.success) {
                getAllReturnOrder();
                _SUCCESS('Return order accepted successfully');
                handleCloseReturnAcceptModal();
                handleCloseDetailsModal();
            }
        } catch (error: any) {
            _ERROR("Unable to accept return order. Please try again later.");
        }
    }
    // =========================================return order accept modal ============================================


    // ==========================================return reject mdoal configuration=====================================
    const [isReturnRejectRejectModalOpen, setIsReturnRejectRejectModalOpen] = useState(false);
    const handleOpenReturnRejectModal = () => {
        setIsReturnRejectRejectModalOpen(true);
    };
    const handleCloseReturnRejectModal = () => {
        setIsReturnRejectRejectModalOpen(false);
    };


    const [returnRejectReason, setReturnRejectReason] = useState('');
    const [returnRejectReasonError, setReturnRejectReasonError] = useState('');
    const handleRejectrReturn = async () => {
        try {
            if (!returnRejectReason || returnRejectReason?.trim() === '') {
                setReturnRejectReasonError("Please enter reject reason")
                return
            }
            const payload = {
                "id": selectedOrder?.id,
                "status_id": 14,
                "note": returnRejectReason
            };
            const res = await put(`/orders/update-return-orders`, payload);
            if (res?.data?.success) {
                getAllReturnOrder();
                _SUCCESS('Return order accepted successfully');
                handleCloseReturnRejectModal();
                handleCloseDetailsModal();
            }
        } catch (error: any) {
            console.log(error);
            _ERROR("Unable to reject return order. Please try again later.");
        }
    }
    // ==========================================return reject mdoal configuration=====================================


    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Return Order</h2>
                    <div className='wraper'>
                        {/* <div className='searchbar_box'>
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
                        </div> */}
                        <div className="flex items-center gap-2">
                            <p className='!mb-0'>Filter by status</p>
                            <div className='common_bg_color common_border flex items-center gap-2 !px-1 !py-[9px]  rounded-sm w-full lg:w-auto '>
                                <select
                                    className={`capitalize focus:outline-none  cursor-pointer common_bg_color w-full lg:w-auto `}
                                    value={statusValue}
                                    onChange={(e: any) => setStatusValue(e.target.value)}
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
                            {allOrders?.orders?.length > 0 ? (
                                allOrders?.orders?.map((order: any) => (
                                    <tr key={order.id}>
                                        {/* Image */}
                                        <td>
                                            <div className="flex items-center justify-start gap-3">
                                                <FallbackImage
                                                    src={order.orderCancelImage?.length > 0 && order.orderCancelImage[0]?.src}
                                                    alt="return"
                                                    width={400}
                                                    height={400}
                                                    // style={{ objectFit: "cover", borderRadius: "6px" }}
                                                    defaultSrc={defaultImage}
                                                    className='!w-[30px] !h-[30px] rounded-full !m-0'
                                                />
                                            </div>
                                        </td>

                                        {/* Product Name */}
                                        <td>{order?.order_item?.product?.name}</td>
                                        <td>{order?.order_item_id}</td>
                                        <td>#{order?.order?.order_id}</td>

                                        {/* Value (payment id or refund id) */}


                                        {/* Created Date */}
                                        <td>{formatSmartDateTime(order?.created_at)}</td>
                                        <td>
                                            <span className='capitalize'>{`${order?.customer?.first_name} ${order?.customer?.last_name}`}</span>
                                        </td>
                                        <td>
                                            {order.order_item?.seller?.sellerProfile?.business_name}
                                        </td>
                                        <td>
                                            {order.payment_id}
                                        </td>
                                        <td>
                                            {/* <span className={`capitalize ${order.refund_status === "return pending" ? "" : order.refund_status === "" ? "" : ""}`}>{order.refund_status}</span> */}
                                            <span className={`${order.refund_status.toLowerCase() === "returned" ? "bg-[#00F5A0] text-[#000000]" : order.refund_status.toLowerCase() === "return rejected" ? "bg-[#e33636] text-[#ffffff]" : order.refund_status.toLowerCase() === "return processing" ? "bg-[#ffd45fff] text-[#000000]" : order.refund_status.toLowerCase() === "return pending" ? "bg-[#ffd45fff] text-[#000000]" : 'bg-white text-black'} badge w-full capitalize `}>
                                                {order.refund_status}
                                            </span>
                                            {/* <span className={`${OrderStatusColors[order.refund_status.toLowerCase()] || 'bg-white text-black'} badge w-full capitalize `}>
                                                {order.refund_status}
                                            </span> */}
                                        </td>


                                        {/* Action */}
                                        <td>
                                            {
                                                (order?.refund_status !== "return processing" && order?.refund_status !== "return rejected" && order?.refund_status !== "returned") && (
                                                    <button className="common_btn2 !py-[2px] !mx-auto !bg-[var(--sk-secondary-color)] !border-[var(--sk-secondary-color)] !text-white hover:!bg-white hover:!text-[var(--sk-secondary-color)]"
                                                        onClick={() => handleOpenDetailsModal(order)}
                                                    >{`Update`}</button>
                                                )
                                            }

                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={100} className="!text-center">
                                        No Data Found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination
                    currentPage={currentPage}
                    totalData={allOrders?.totalCount}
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


            {/* Return Details Modal */}
            <CommonModal open={openDetailsModal} onClose={handleCloseDetailsModal} title='Return order details' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div className="common_bg_color rounded-lg common_border !p-4 transform transition-all duration-300">
                    <div className="flex flex-col gap-4">
                        {selectedOrder !== null && selectedOrder?.orderCancelImage?.length > 0 &&
                            <div className="productslider_box !w-[100%] md:!w-[100%] lg:!w-[55%] !mx-auto">
                                <div className="">
                                    <Swiper
                                        modules={[Navigation, SwiperPagination, Thumbs]}
                                        spaceBetween={10}
                                        navigation={true}
                                        pagination={{ clickable: true }}
                                        thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                                        className="main-swiper aspect-square"
                                    >
                                        {selectedOrder?.orderCancelImage?.map((image: any, index: any) => (
                                            <SwiperSlide key={index}>
                                                <FallbackImage src={image.src}
                                                    alt={image.name}
                                                    className="w-full h-full object-cover rounded-[25px]"
                                                    height={1350}
                                                    width={1080} defaultSrc={defaultImage} />
                                            </SwiperSlide>
                                        ))}
                                    </Swiper>
                                </div>
                            </div>
                        }
                        <div className="!flex-1 !space-y-2">
                            <div className="flex flex-col">
                                <span className="font-bold  common_text_color">
                                    {selectedOrder !== null && selectedOrder?.order_item?.product?.name}
                                </span>
                                <span className="font-bold ">
                                    {selectedOrder !== null && selectedOrder?.order_item?.product?.description}
                                </span>
                            </div>
                            <div className="flex gap-2 justify-between items-center">
                                <span className='cardhead !mb-0'>{`₹${selectedOrder?.order_item?.product?.mrp}`}</span>
                            </div>
                            <div className="flex flex-col flex-wrap gap-1 text-sm ">
                                <span>{`Seller: ${selectedOrder?.order_item?.seller?.sellerProfile?.business_name}`}</span>
                            </div>
                            <div className="flex flex-col flex-wrap gap-1 text-sm ">
                                <span>{`Buyer: ${selectedOrder?.customer?.first_name} ${selectedOrder?.customer?.last_name}`}</span>
                            </div>
                            <div className="flex flex-col flex-wrap gap-1 text-sm ">
                                <span>{`Return Note: ${selectedOrder?.note}`}</span>
                            </div>
                        </div>
                    </div>
                    <div className='flex justify-end gap-2'>
                        <button className='common_btn2_active' onClick={handleOpenReturnRejectModal}>Reject</button>
                        <button className='common_btn2 !py-[2px]' onClick={handleOpenReturnAcceptModal}>Accept</button>
                    </div>
                </div>
            </CommonModal>


            {/* Return accept Modal */}
            <CommonModal open={isReturnAcceptModalOpen} onClose={handleCloseReturnAcceptModal} title='Accept return' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div>
                    <p>{`Are you sure you want to Accept this return?`}</p>
                    <div className='flex justify-end gap-2 !mt-3'>
                        <button className='common_btn2_active' onClick={handleCloseReturnAcceptModal}>{`Close`}</button>
                        <button className='common_btn2 !py-[2px]' onClick={handleSubmitReturnAccept}>{`Accept`}</button>
                    </div>
                </div>
            </CommonModal>


            {/* Return rejection Modal */}
            <CommonModal open={isReturnRejectRejectModalOpen} onClose={handleCloseReturnRejectModal} title='Reject return' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div>
                    <p>{`Are you sure you want to reject this return?`}</p>
                    <div>
                        <CommonTextarea
                            name='returnRejectReason'
                            value={returnRejectReason}
                            label='Enter Rejection Reason'
                            onChange={(e) => { setReturnRejectReason(e.target.value); setReturnRejectReasonError('') }}
                            error={returnRejectReasonError}
                            errorMessage={returnRejectReasonError}
                            textAreaClass='!rounded-lg'
                        />
                    </div>
                    <div className='flex justify-end gap-2 !mt-3'>
                        <button className='common_btn2_active' onClick={handleCloseReturnRejectModal}>{`Close`}</button>
                        <button className='common_btn2 !py-[2px]' onClick={handleRejectrReturn}>{`Reject`}</button>
                    </div>
                </div>
            </CommonModal>
        </>
    )
}