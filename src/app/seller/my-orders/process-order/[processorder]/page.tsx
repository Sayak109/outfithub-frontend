'use client';

import { get, post, put } from '@/lib/api';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Thumbs, FreeMode } from 'swiper/modules';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import Image from 'next/image';
import { formatDate } from '@/lib/common';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { set } from 'date-fns';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import defaultImage from "../../../../../assets/images/default_product_image.png"
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { MapIcon, Search } from 'lucide-react';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';

const SellerOrderProcessing = () => {
    const router = useRouter();
    const params = useParams();
    const searchParams = useSearchParams();
    const productId: any = searchParams?.get("pid");
    const orderId: any = params?.processorder;

    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [orderDetails, setOrderDetails] = useState<any>(null);
    const [currentProduct, setCurrentProduct] = useState<any>(null);

    const [length, setLength] = useState('');
    const [lengthError, setLengthError] = useState('');
    const [breadth, setBreadth] = useState('');
    const [breadthError, setBreadthError] = useState('');
    const [height, setHeight] = useState('');
    const [heightError, setHeightError] = useState('');
    const [weight, setWeight] = useState('');
    const [weightError, setWeightError] = useState('');

    const [selectedPickupLocation, setSelectedPickupLocation] = useState<any>(null);
    const [isOrderProcessing, setIsOrderProcessing] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        // ✅ Allow only numbers with optional decimal (max 3 digits after decimal)
        const regex = /^\d*(\.\d{0,3})?$/;

        if (regex.test(value)) {
            switch (name) {
                case 'length':
                    setLength(value);
                    setLengthError('');
                    break;
                case 'breadth':
                    setBreadth(value);
                    setBreadthError('');
                    break;
                case 'height':
                    setHeight(value);
                    setHeightError('');
                    break;
                case 'weight':
                    setWeight(value);
                    setWeightError('');
                    break;
            }
        } else {
            switch (name) {
                case 'length':
                    setLengthError('Only numbers allowed (max 3 decimals)');
                    break;
                case 'breadth':
                    setBreadthError('Only numbers allowed (max 3 decimals)');
                    break;
                case 'height':
                    setHeightError('Only numbers allowed (max 3 decimals)');
                    break;
                case 'weight':
                    setWeightError('Only numbers allowed (max 3 decimals)');
                    break;
            }
        }
    };

    const getlocationDetails = (location: any) => {
        // console.log(location, "sjfhshjf3hjfhjsdfh");
        setSelectedPickupLocation(location?.pickup_location);
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {

            let isValid = true;
            const min = 0.5;

            const lengthNum = parseFloat(length);
            const breadthNum = parseFloat(breadth);
            const heightNum = parseFloat(height);
            const weightNum = parseFloat(weight);

            if (!length || isNaN(lengthNum) || lengthNum < min) {
                setLengthError(`Length must be at least ${min} cm`);
                isValid = false;
            }

            if (!breadth || isNaN(breadthNum) || breadthNum < min) {
                setBreadthError(`Breadth must be at least ${min} cm`);
                isValid = false;
            }

            if (!height || isNaN(heightNum) || heightNum < min) {
                setHeightError(`Height must be at least ${min} cm`);
                isValid = false;
            }

            if (!weight || isNaN(weightNum) || weightNum < 0) {
                setWeightError(`Weight must be grater than 0 kg`);
                isValid = false;
            }

            if (!isValid) return;

            const data = {
                "pickuplocation": selectedPickupLocation,
                "orderId": +(orderId),
                "orderItemsId": +(productId),
                "length": +(length),
                "breadth": +(breadth),
                "height": +(height),
                "weight": +(weight),
            };

            // console.log(data, "sjfhshjf3hjfhjsdfh");
            // return;
            setIsOrderProcessing(true);
            const res = await post(`/delivery/shiprocket-order`, data);
            if (res?.data?.success) {
                _SUCCESS("Order processed successfully.");
                router?.push('/seller/my-orders');
            }

            // console.log({ length, breadth, height, weight }, "sdfkjsdfsd");
            // alert('Form submitted successfully!');
        } catch (error: any) {
            setIsOrderProcessing(false);
            _ERROR(error.response.data.message);
        } finally {
            setIsOrderProcessing(false);
        }
    };



    // "length": "",
    //   "breadth": "",
    //   "height": "",
    //   "weight": "",

    const getOrderDetailsById = async () => {
        try {
            const res = await get(`/orders/seller/${productId}`);
            if (res?.data?.success) {
                setOrderDetails(res?.data?.data?.[0]);
                const productDetails = res?.data?.data?.[0]
                console.log(productDetails, 'productDetails')
                const currentProduct = productDetails?.order_items?.filter((product: any) => product?.id === productId)[0];
                setCurrentProduct(currentProduct);
                const otherProducts = productDetails?.order_items?.filter((product: any) => product?.id !== productId);
                const totals = productDetails?.order_items?.reduce(
                    (acc: any, item: any) => {
                        const shipping = parseFloat(item.item_metadata.shipping) || 0;
                        const mrp = parseFloat(item.item_metadata.mrp) || 0;

                        acc.totalShipping += shipping * item.item_quantity;
                        acc.totalMRP += mrp * item.item_quantity;

                        return acc;
                    },
                    { totalShipping: 0, totalMRP: 0 }
                );
                const discountAmount = parseFloat(productDetails?.order_details?.discount_amount)
                const finalAmount = ((totals.totalMRP - discountAmount) + totals.totalShipping);
            }
        } catch (error: any) {
            console.log(error, "error")
        }
    }

    console.log(`${orderDetails?.order_details?.shipping?.metadata?.first_name} ${orderDetails?.order_details?.shipping?.metadata?.last_name}`, "khfgsdfhgfghfsdfghsdf")
    console.log(orderDetails, "orderDetails")

    useEffect(() => {
        if (orderId && productId) {
            getOrderDetailsById();
        }
    }, [orderId, productId])
    return (
        <div className='!px-2'>
            {/* <h1 className="text-2xl font-bold text-center mt-10">Seller Order Processing Page</h1> */}
            <div className='rounded-md  !p-2 flex items-center gap-2 common_bg_color'>
                <div className=' !w-[150px] !h-[150px]'>
                    <Swiper
                        // modules={[Navigation, Pagination, Thumbs]}
                        spaceBetween={10}
                        // navigation={true}
                        pagination={{ clickable: true }}
                        autoplay={{ delay: 2500 }}
                        thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                        className="main-swiper aspect-square"
                    >
                        {currentProduct?.item_metadata?.images.map((image: any, index: any) => (
                            <SwiperSlide key={index}
                            >
                                <FallbackImage src={image.src}
                                    alt={image.name}
                                    className="!w-[100%] !h-[100%] object-cover rounded-[5px]"
                                    height={2070}
                                    width={2070} defaultSrc={defaultImage}
                                />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
                <div className="flex flex-col">
                    <span className="font-bold  ">
                        <span className="common_text_color">{`Order ID: `}</span><span>{currentProduct !== null && (orderDetails?.order_id || currentProduct?.id)}</span>
                    </span>
                    <span className="font-bold ">
                        <span className="common_text_color">{`Name: `}</span><span>{currentProduct !== null && currentProduct?.item_metadata?.name}</span>
                    </span>
                    <span className="font-bold ">
                        <span className="common_text_color">{`Price: `}</span><span>{currentProduct !== null && currentProduct?.item_metadata?.mrp}</span>
                    </span>
                    <span className="font-bold ">
                        <span className="common_text_color">{`Date: `}</span><span>{formatDate(orderDetails !== null && orderDetails?.order_date)}</span>
                    </span>
                    {/* <span className="font-bold ">
                        <i className="fa-solid fa-indian-rupee-sign text-[14px]"></i> {`${currentProduct !== null && currentProduct?.item_metadata?.mrp}`}
                    </span> */}
                </div>
            </div>

            <div className="common_bg_color !p-4 r rounded-[15px] !mt-5">
                <h2 className="cardhead ">Product Box Details</h2>
                {/* <div>
                    <ul className=''>
                        <li>
                            <span className="common_text_color">{`Height, Width, and Breadth should be in CM`}</span>
                        </li>
                        <li>
                            <span className="common_text_color">{`Weight must be in KG`}</span>
                        </li>
                    </ul>
                </div> */}
                <div className='form_wrap !mb-0'>
                    <div className='flex gap-2 items-center !mb-4'>
                        <SellerSeachComponent getlocationDetails={getlocationDetails} />
                        <button className="common_btn2 !bg-[var(--sk-secondary-color)] !border-[var(--sk-secondary-color)] !text-white hover:!text-[var(--sk-secondary-color)] hover:!bg-transparent !py-1" onClick={() => router.push("/seller/create-pickup-location")}>
                            Add
                        </button>
                    </div>
                    <div className="wraper !mb-4">
                        <CommonInput
                            label='Length(cm)'
                            name='length'
                            value={length}
                            onChange={handleChange}
                            type="text"
                            error={lengthError !== ""}
                            errorMessage={lengthError}
                            requiredField
                        />
                        <CommonInput
                            label='Breadth(cm)'
                            name='breadth'
                            value={breadth}
                            onChange={handleChange}
                            type="text"
                            error={breadthError !== ""}
                            errorMessage={breadthError}
                            requiredField
                        />
                    </div>
                    <div className="wraper">
                        <CommonInput
                            label='Height(cm)'
                            name='height'
                            value={height}
                            onChange={handleChange}
                            type="text"
                            error={heightError !== ""}
                            errorMessage={heightError}
                            requiredField
                        />
                        <CommonInput
                            label='Weight(kg)'
                            name='weight'
                            value={weight}
                            onChange={handleChange}
                            type="text"
                            error={weightError !== ""}
                            errorMessage={weightError}
                            requiredField
                        />
                    </div>
                </div>
                <div className='w-full flex justify-end items-center'>
                    <button className="common_btn2 !px-[27px] !py-2" onClick={handleSubmit}>
                        {isOrderProcessing ? <CommonLoader /> : "Submit"}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SellerOrderProcessing


const SellerSeachComponent = ({ getlocationDetails, locationSearchTerm, rollId, placeholder }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
    const [selectedPickupLocation, setSelectedPickupLocation] = useState<any>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [allPickUpLocation, setAllPickUplocation] = useState<any[]>([]);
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

    const getPickuplocations = async () => {
        if (!isOpen && !searchTerm) return;
        setLoading(true);
        try {
            const res = await put("/seller/pickup-address", { search: debouncedSearchTerm });
            if (res?.data?.success) {
                console.log(res?.data?.data, "pickuplocation");
                setAllPickUplocation(res?.data?.data);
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
            getPickuplocations();
        }
    }, [debouncedSearchTerm, isOpen]);

    const handleSelect = (location: any) => {
        console.log(location, "sellersdfsdfdsf")
        setSelectedPickupLocation(location);
        setSearchTerm(`${location?.pickup_location} `);
        getlocationDetails(location);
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
            <div className="w-full ">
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
                                onChange={(e) => { setSearchTerm(e.target.value); locationSearchTerm(e.target.value); }}
                                onFocus={handleInputFocus}
                                onBlur={handleInputBlur}
                                placeholder={`Search your pickup location...`}
                                className={`w-full !pl-2 !pr-4 !py-[7px] common_bg_color common_border rounded-[50px]  transition-all duration-300 focus:outline-none  `}
                            />
                        </div>

                        {/* Dropdown */}
                        {isOpen && (
                            <div className={`absolute z-50 w-full !mt-2 common_bg_color common_border rounded-xl shadow-xl overflow-hidden transition-all duration-300 transform origin-top animate-in slide-in-from-top-2 ${theme === "dark" ? "!bg-black opacity-95" : ""}`}>
                                <div className="max-h-80 overflow-y-auto">
                                    {loading ? (
                                        <LoadingSkeleton />
                                    ) : allPickUpLocation?.length > 0 ? (
                                        <div className="!py-2">
                                            {allPickUpLocation.map((location: any, index) => (
                                                <div
                                                    key={location.id}
                                                    onClick={() => handleSelect(location)}
                                                    className="flex items-start !space-x-3 !px-4 !py-2 cursor-pointer transition-all duration-200 hover:common_bg_color border-b common_border_color"
                                                    style={{
                                                        animationDelay: `${index * 50}ms`,
                                                    }}
                                                >
                                                    <i className="fa-solid fa-location-dot self-between text-center"></i>
                                                    <div className="flex-1 min-w-0 flex flex-col ">
                                                        <span className="font-medium capitalize truncate !text-[13px] ">
                                                            {location?.pickup_location}
                                                        </span>
                                                        <span className="!text-[13px] ">
                                                            {location?.address}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : searchTerm && !loading ? (
                                        <div className="!px-4 !py-8 text-center ">
                                            <MapIcon className="w-12 h-12 !mx-auto !mb-3 " />
                                            <p className="text-lg font-medium">No Address found</p>
                                            <p className="text-sm">Try adjusting your search terms</p>
                                        </div>
                                    ) : (
                                        <div className="!px-4 !py-8 text-center">
                                            <Search className="w-12 h-12 !mx-auto !mb-3 " />
                                            <p className="text-lg font-medium">Start typing to search</p>
                                            <p className="text-sm">Find address by pickup location</p>
                                        </div>
                                    )}
                                </div>

                                {/* Dropdown Footer */}
                                {allPickUpLocation?.length > 0 && !loading && (
                                    <div className="border-t common_border_color">
                                        <p className="text-xs text-center !p-1">
                                            {allPickUpLocation.length} location {allPickUpLocation.length !== 1 ? 's' : ''} found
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