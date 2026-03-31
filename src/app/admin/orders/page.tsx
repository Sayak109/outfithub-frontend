'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import Pagination from '@/components/adminComponents/pagination';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { use, useCallback, useEffect, useRef, useState } from 'react';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { get, patch, put } from '@/lib/api';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { OrderStatusColors } from '@/lib/seed.enum';
import defaultImage from "../../../assets/images/default_product_image.png";
import Image from 'next/image';
import { Search, User, Loader2, X, CheckCircle } from 'lucide-react';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { formatSmartDateTime } from '@/lib/common';
import { useRouter, useSearchParams } from 'next/navigation';
import defaultProfile from "../../../assets/images/profile.jpg"
import CommonSelect from '@/components/CommonComponent/CommonInput/CommonSelectDropwown';

export default function OrderPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <OrderPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const columns = [
    // { key: 'no', label: 'No' },
    { key: 'order_id', label: 'Order Id' },
    { key: 'buyer_info', label: 'Buyer Info' },
    { key: 'sellerer_info', label: 'Seller Info' },
    { key: 'items', label: 'Items' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'price', label: 'Price' },
    { key: 'shipping_charge', label: 'Shipping Charge' },
    { key: 'admin_commission', label: 'Admin Commission' },
    { key: 'order_date', label: 'Order Date' },
    { key: 'status', label: 'Status' },
    { key: 'action', label: 'Action' },
];

const OrderPageContent = () => {
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<number | undefined>(undefined);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [orders, setOrders] = useState([]);
    const [orderStatus, setOrderStatus] = useState<any>([]);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [orderToDelete, setOrderToDelete] = useState<any>(null);
    const [openModal, setOpenModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const filteredOrders = orders;
    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowsPerPage);
    const startIdx = (currentPage - 1) * rowsPerPage;
    const endIdx = startIdx + rowsPerPage;
    const [selectedSeller, setSelectedSeller] = useState<any>(null);
    const [sellerSearchValue, setSellerSearchValue] = useState('');
    const [selectedbBuyer, setSelectedBuyer] = useState<any>(null);
    const [buyerSearchValue, setBuyerSearchValue] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<any>("");
    console.log(selectedStatus, "selectedStatus")


    const buyerIdParams = useSearchParams().get("user");
    const returnStatus = useSearchParams().get("return");
    console.log(buyerIdParams, "buyerIdParams")

    useEffect(() => {
        if (buyerIdParams) {
            setSelectedBuyer(buyerIdParams)
        }
        if (buyerIdParams && returnStatus) {
            setSelectedBuyer(buyerIdParams);
            setSelectedStatus([10, 11, 13, 14])
        }
    }, [buyerIdParams])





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

    const getSellerDetails = (seller: any) => {
        console.log(seller, "sjfhshjf3hjfhjsdfh");
        setSelectedSeller(seller?.id)
    };
    const getBuyerDetails = (seller: any) => {
        console.log(seller, "sjfhshjf3hjfhjsdfh");
        setSelectedBuyer(seller?.id)
    };

    const sellerSearchTerm = (val: string) => {
        setSellerSearchValue(val);
        if (val === "") {
            setSelectedSeller(null)
        }
    }
    const buyerSearchTerm = (val: string) => {
        setBuyerSearchValue(val);
        if (val === "") {
            setSelectedBuyer(null)
        }
    }

    const [dateRange, setDateRange] = useState({
        startDate: "",
        endDate: "",
    });

    const getDateRangeHandler = useCallback((range: any) => {
        setDateRange(range);
    }, []);




    const fetchOrderData = async (page: number, rowsPerPage: number, searchWord: string, sort?: number) => {
        const payload: any = {
            page,
            rowsPerPage,
            search: searchWord,
            sellerId: selectedSeller,
            buyerId: selectedbBuyer,
            "status": returnStatus ? [10, 11, 13, 14] : + (selectedStatus),
            startDate: dateRange.startDate || undefined, // already ISO from DateFilter
            endDate: dateRange.endDate || undefined,
            ...(sort ? { sort } : {})
        };
        try {
            const orderData = await put("/orders", payload)
            setOrders(orderData.data.data.Orders)
            setTotalData(orderData.data.data.Total)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    const fetchOrderStatus = async () => {
        try {
            const orderData = await get("/orders/status");
            console.log(orderData.data.data, 'sfsfwerwer23423423')
            const finalData = orderData.data.data.map((item: any) => {
                return {
                    label: item.title,
                    value: item.id
                }
            })
            // setOrderStatus(finalData)
            setOrderStatus((prev: any) => [{ id: "0", title: "All Status" }, ...orderData.data.data])
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    useEffect(() => {
        fetchOrderData(currentPage, rowsPerPage, search, sort)
    }, [rowsPerPage, currentPage, search, sort, selectedSeller, sellerSearchValue === "", selectedStatus, selectedbBuyer, buyerSearchValue === "", dateRange])

    useEffect(() => {
        fetchOrderStatus()
    }, [currentPage])

    const updateOrderStatus = async (order_item_id: string, status_id: number) => {
        try {
            const payload: any = {
                order_status_id: status_id
            };
            const updateStatus = await patch(`/orders/${order_item_id}`, payload)
            fetchOrderData(currentPage, rowsPerPage, search, sort)
            _SUCCESS("Order status updated successfully.")
        } catch (error: any) {
            _ERROR("Failed to update order status.")
        }
    }

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Orders</h2>
                    <div className="wraper ">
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
                <div className='flex justify-end items-center flex-wrap  w-full gap-3 !my-4 '>
                    {/* <div className=''>
                    </div> */}
                    <DateFilter getDateRangeHandler={getDateRangeHandler} />

                    <SellerSeachComponent getSellerDetails={getSellerDetails} sellerSearchTerm={sellerSearchTerm} rollId={3} placeholder="Seller" />
                    <SellerSeachComponent getSellerDetails={getBuyerDetails} sellerSearchTerm={buyerSearchTerm} rollId={4} placeholder="Buyer" />
                    <div className='common_bg_color common_border flex items-center gap-2 !px-1 !py-[9px]  rounded-sm w-full lg:w-auto '>
                        <select
                            className={`capitalize focus:outline-none  cursor-pointer common_bg_color w-full lg:w-auto `}
                            value={selectedStatus}
                            onChange={(e: any) => setSelectedStatus(e.target.value)}
                        >
                            {orderStatus.map((status: any) => (
                                <option key={status.id} value={status.id}>
                                    {status.title}
                                </option>
                            ))}
                        </select>
                    </div>
                    {/* <CommonSelect
                        label='Status'
                        name='status'
                        value={selectedStatus}
                        onChange={(e: any) => setSelectedStatus(e.target.value)}
                        options={orderStatus}
                    /> */}
                    {/* <div className='flex w-full gap-2 justify-end'>

                    </div> */}

                </div>
                <div className="" >
                    <div className="adminCard_table" >
                        <table className="table">
                            <thead>
                                <tr>
                                    {columns.map((col: any) => (
                                        <th key={col.key}>{col.label}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {orders && orders.length > 0 ? (
                                    orders.map((order: any, orderIndex: number) => {
                                        const items = order.order_items || [];

                                        return items.map((item: any, itemIndex: number) => {
                                            const meta = item.item_metadata;
                                            const mainImage = meta?.images?.find((img: any) => img.main_image) || meta?.images?.[0];
                                            console.log(item, "itemsrfewrt6347634")

                                            return (
                                                <tr key={`${order.id}-${item.id}`}>
                                                    {/* <td>{orderIndex + 1}</td> */}
                                                    <td>#{order.order_id}</td>
                                                    <td>
                                                        {order.customer?.first_name || order.customer?.last_name
                                                            ? `${order.customer?.first_name || ''} ${order.customer?.last_name || ''}`.trim()
                                                            : '--'}
                                                    </td>
                                                    <td>{`${item?.seller?.sellerProfile?.business_name !== null && item?.seller?.sellerProfile?.business_name !== undefined ? item?.seller?.sellerProfile?.business_name : `--`}`}</td>
                                                    <td>
                                                        <div className="flex items-center  gap-3">
                                                            <div className="w-14 h-14 rounded-md overflow-hidden">
                                                                {mainImage && (
                                                                    <FallbackImage
                                                                        src={mainImage.src}
                                                                        defaultSrc={defaultImage}
                                                                        height={150}
                                                                        width={150}
                                                                    />
                                                                )}
                                                            </div>
                                                            <div>
                                                                <div>{meta.name}</div>
                                                                {/* <div>Quantity: {item.item_quantity}</div>
                                                                <div>Price: ₹{meta.mrp}</div> */}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>{item.item_quantity}</td>
                                                    <td>₹{(item.total_item_amount) - ((meta.shipping) * item.item_quantity)}</td>
                                                    <td>₹{meta.shipping}</td>
                                                    <td>₹{item.sellerWalletTransaction?.[0]?.commision_charges_amount || "0.00"}</td>
                                                    {/* <td>
                                                        <select
                                                            className={`capitalize focus:outline-none rounded-full !w-[60%] ${OrderStatusColors[item.order_status.title.toLowerCase()] || 'bg-white text-black'}`}
                                                            value={item.order_status.id}
                                                            onChange={(e) => updateOrderStatus(item.id, Number(e.target.value))}
                                                        >
                                                            {orderStatus.map((status: any) => (
                                                                <option key={status.id} value={status.id}>
                                                                    {status.title}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td> */}
                                                    <td>{formatSmartDateTime(order.order_date)}</td>
                                                    <td>
                                                        <span className={`${OrderStatusColors[item.order_status.title.toLowerCase()] || 'bg-white text-black'} badge w-full capitalize `}>
                                                            {item?.order_status?.title}
                                                        </span>
                                                    </td>

                                                    < td className="" >
                                                        <div className='flex flex-row justify-center gap-2' >
                                                            <CustomTooltip content="Info">
                                                                <i
                                                                    className='cursor-pointer fa-solid fa-circle-info'
                                                                    onClick={() => router?.push(`/admin/orders/${order.id}?oid=${item.id}`)}
                                                                ></i>
                                                            </CustomTooltip>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        });
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={columns.length} className="!text-center">
                                            No Data Found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <div>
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
                </div>
            </AdminLayout >
        </>
    )
}


const SellerSeachComponent = ({ getSellerDetails, sellerSearchTerm, rollId, placeholder }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
    const [selectedSeller, setSelectedSeller] = useState<any>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [allSeller, setAllSeller] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const { theme } = useThemeContext();
    console.log(theme, "theme");
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500); // Adjust the delay as needed

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const getAllSeller = async () => {
        if (!isOpen && !searchTerm) return;
        setLoading(true);
        try {
            const res = await put("/admin/users", {
                "role_id": rollId,
                "page": 1,
                "rowsPerPage": 1000000000,
                "search": debouncedSearchTerm
            });
            if (res?.data?.success) {
                console.log(res?.data?.data?.Users, "users");
                setAllSeller(res?.data?.data?.Users);
            }
        } catch (error: any) {
            _ERROR(error.response.data.message);
        } finally {
            setLoading(false); // Set loading to false after the request
        }
    };
    // Trigger search when debounced term changes or dropdown opens
    useEffect(() => {
        if (isOpen || debouncedSearchTerm) {
            getAllSeller();
        }
    }, [debouncedSearchTerm, isOpen]);

    const handleSelect = (seller: any) => {
        console.log(seller, "sellersdfsdfdsf")
        setSelectedSeller(seller);
        if (rollId === 3) {
            setSearchTerm(`${seller?.sellerProfile?.business_name}`);
        } else {
            setSearchTerm(`${seller?.first_name} ${seller?.last_name}`);
        }
        getSellerDetails(seller);
        // setSearchTerm('');
        setIsOpen(false);
        setIsFocused(false);
        inputRef.current?.blur();
    };
    const handleInputFocus = () => {
        setIsFocused(true);
        setIsOpen(true);
    };

    const handleInputBlur = () => {
        setIsFocused(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: any) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
                setIsFocused(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const LoadingSkeleton = () => (
        <div className="!space-y-2 !p-2">
            {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center !space-x-3 !p-3 animate-pulse">
                    <div className={`w-10 h-10 bg-gray-200 rounded-full ${theme === "dark" ? "bg-gray-900" : ""}`}></div>
                    <div className="flex-1 !space-y-2">
                        <div className={`h-4 bg-gray-200 rounded w-3/4 ${theme === "dark" ? "bg-gray-900" : ""}`}></div>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <>
            <div className="w-full lg:w-[280px] ">
                <div className="!space-y-4">
                    {/* Search Input */}
                    <div className="relative" ref={dropdownRef}>
                        <div className={`relative transition-all duration-300 `}>
                            <div className="absolute inset-y-0 right-0 !pr-4 flex items-center pointer-events-none">
                                <i className="fa-solid fa-chevron-down"></i>
                            </div>
                            <input
                                ref={inputRef}
                                type="text"
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); sellerSearchTerm(e.target.value); }}
                                onFocus={handleInputFocus}
                                onBlur={handleInputBlur}
                                placeholder={`Search for a ${placeholder}...`}
                                className={`w-full !pl-2 !pr-4 !py-[7px] common_bg_color common_border rounded  transition-all duration-300 focus:outline-none  `}
                            />
                        </div>

                        {/* Dropdown */}
                        {isOpen && (
                            <div className={`absolute z-50 w-full !mt-2 common_bg_color common_border rounded-xl shadow-xl overflow-hidden transition-all duration-300 transform origin-top animate-in slide-in-from-top-2 ${theme === "dark" ? "!bg-black opacity-95" : ""}`}>
                                <div className="max-h-80 overflow-y-auto">
                                    {loading ? (
                                        <LoadingSkeleton />
                                    ) : allSeller.length > 0 ? (
                                        <div className="!py-2">
                                            {allSeller.map((seller: any, index) => (
                                                <div
                                                    key={seller.id}
                                                    onClick={() => handleSelect(seller)}
                                                    className="flex items-center !space-x-3 !px-4 !py-3 cursor-pointer transition-all duration-200 hover:common_bg_color"
                                                    style={{
                                                        animationDelay: `${index * 50}ms`,
                                                    }}
                                                >
                                                    <div className="relative flex-shrink-0">
                                                        {rollId === 3 ? (
                                                            <FallbackImage
                                                                src={seller?.sellerProfile?.business_logo}
                                                                alt={`${seller?.first_name} ${seller?.last_name}`}
                                                                height={100}
                                                                width={100}
                                                                className="!w-[35px] !h-[35px] rounded-full object-cover"
                                                                defaultSrc={defaultProfile}
                                                            />
                                                        ) : (
                                                            <FallbackImage
                                                                src={seller?.image || defaultProfile}
                                                                alt={`${seller?.first_name} ${seller?.last_name}`}
                                                                height={100}
                                                                width={100}
                                                                className="!w-[35px] !h-[35px] rounded-full object-cover"
                                                                defaultSrc={defaultProfile}
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0 flex flex-col ">
                                                        <span className="font-medium capitalize truncate !text-[13px] ">
                                                            {placeholder?.toLowerCase() === "buyer" ? `${seller.first_name} ${seller.last_name}` : seller.sellerProfile !== null ? `${seller.sellerProfile?.business_name}` : "Seller"}
                                                        </span>
                                                        <span className="!text-[13px] ">
                                                            {`${seller?.email}  ${seller?.phone_no !== null && seller?.phone_no !== "" && seller?.phone_no !== undefined ? `| ${seller?.phone_no}` : ""}`}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : searchTerm && !loading ? (
                                        <div className="!px-4 !py-8 text-center ">
                                            <User className="w-12 h-12 !mx-auto !mb-3 " />
                                            <p className="text-lg font-medium">{`No ${placeholder} found`}</p>
                                            <p className="text-sm">Try adjusting your search terms</p>
                                        </div>
                                    ) : (
                                        <div className="!px-4 !py-8 text-center">
                                            <Search className="w-12 h-12 !mx-auto !mb-3 " />
                                            <p className="text-lg font-medium">Start typing to search</p>
                                            <p className="text-sm">{`Find ${placeholder} by name`}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Dropdown Footer */}
                                {allSeller.length > 0 && !loading && (
                                    <div className="border-t common_border_color">
                                        <p className="text-xs text-center !p-1">
                                            {allSeller.length} seller{allSeller.length !== 1 ? 's' : ''} found
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
};




const DateFilter = ({ getDateRangeHandler }: any) => {
    const [dateRange, setDateRange] = useState({
        startDate: "",
        endDate: "",
    });

    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

    const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const date = new Date(e.target.value);
        const startOfDay = new Date(date.setUTCHours(0, 0, 0, 0)).toISOString();

        setDateRange((prev) => {
            // If there’s already an endDate but it’s before new startDate → reset endDate
            if (prev.endDate && new Date(prev.endDate) < new Date(startOfDay)) {
                return { startDate: startOfDay, endDate: "" };
            }
            return { ...prev, startDate: startOfDay };
        });
    };

    const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const date = new Date(e.target.value);
        const endOfDay = new Date(date.setUTCHours(23, 59, 59, 999)).toISOString();

        setDateRange((prev) => {
            // If no startDate yet, allow setting endDate
            if (!prev.startDate) {
                return { ...prev, endDate: endOfDay };
            }
            // If startDate exists but endDate < startDate → reset endDate
            if (new Date(endOfDay) < new Date(prev.startDate)) {
                return { ...prev, endDate: "" };
            }
            return { ...prev, endDate: endOfDay };
        });
    };

    useEffect(() => {
        if (dateRange.startDate && dateRange.endDate) {
            getDateRangeHandler(dateRange);
        }
    }, [dateRange, getDateRangeHandler]);


    return (
        <div className="!p-[2px] common_bg_color rounded-md common_border !px-[4px] w-full lg:w-auto ">
            <div className="flex items-center justify-start flex-wrap gap-4">
                <div className="flex  flex-col lg:flex-row items:start lg:items-center lg:gap-2 w-full lg:w-auto">
                    <label className="text-sm font-medium">Start Date</label>
                    <input
                        type="date"
                        className="common_border rounded-sm !px-3 !py-1 focus:outline-none cursor-pointer"
                        onChange={handleStartDateChange}
                        value={
                            dateRange.startDate
                                ? new Date(dateRange.startDate).toISOString().split("T")[0]
                                : ""
                        }
                        max={today}
                    />
                </div>
                <div className="flex flex-col lg:flex-row items:start  lg:items-center lg:gap-2 w-full lg:w-auto">
                    <label className="text-sm font-medium">End Date</label>
                    <input
                        type="date"
                        className="common_border rounded-sm !px-3 !py-[3px] focus:outline-none cursor-pointer"
                        onChange={handleEndDateChange}
                        value={
                            dateRange.endDate
                                ? new Date(dateRange.endDate).toISOString().split("T")[0]
                                : ""
                        }
                        min={
                            dateRange.startDate
                                ? new Date(dateRange.startDate).toISOString().split("T")[0]
                                : undefined
                        }
                        max={today}
                    />
                </div>
            </div>
        </div>
    );
};

