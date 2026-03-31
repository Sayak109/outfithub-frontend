"use client";
import React, { use, useEffect, useState } from 'react';
import {
    Package,
    User,
    MapPin,
    Calendar,
    CreditCard,
    Phone,
    Mail,
    ShoppingBag,
    Truck,
    CheckCircle,
    Clock,
    CircleX,
    AlertCircle,
    ChevronRight,
    Eye,
    Edit,
    Download,
    IndianRupee
} from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { get } from '@/lib/api';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import Image from 'next/image';
import { OrderStatusColors } from '@/lib/seed.enum';
import { StatusBadge } from '@/components/clientComponents/StatusBadge/StatusBadge';

interface OrderData {
    success: boolean;
    message: string;
    data: {
        payment_status: string;
        amount: string;
        order_date: string;
        customer: {
            first_name: string;
            last_name: string;
            email: string;
            phone_no: string;
        };
        order_items: Array<{
            id: string;
            item_quantity: number;
            total_item_amount: string;
            item_metadata: {
                id: string;
                name: string;
                sku: string;
                mrp: string;
                shipping: string;
                tax: number;
                categories: string[];
                attributes: Array<{
                    name: string;
                    values: string[];
                }>;
                images: Array<{
                    id: string;
                    name: string;
                    src: string;
                    main_image: boolean;
                }>;
            };
            seller: {
                first_name: string;
                last_name: string;
                email: string;
                phone_no: string | null;
                sellerProfile: {
                    business_name: string;
                    business_tag: string;
                } | null;
            };
            order_status: {
                id: string;
                title: string;
            };
        }>;
        order_details: {
            order_amount: string;
            billing: {
                metadata: {
                    address1: string;
                    first_name: string;
                    last_name: string;
                    mobile_no: number;
                    city: string;
                    state: string;
                    landmark: string;
                    pincode: number;
                    type: string;
                };
            };
            shipping: {
                metadata: {
                    address1: string;
                    first_name: string;
                    last_name: string;
                    mobile_no: number;
                    city: string;
                    state: string;
                    landmark: string;
                    pincode: number;
                    type: string;
                };
            };
        };
    };
}

const s: React.FC<{ status: string }> = ({ status }) => {
    const getStatusConfig = (status: string) => {
        switch (status.toLowerCase()) {
            case 'delivered':
                return {
                    color: OrderStatusColors[status.toLowerCase()],
                    icon: <CheckCircle className="w-4 h-4" />,
                };
            case 'processing':
                return {
                    color: OrderStatusColors[status.toLowerCase()],
                    icon: <Clock className="w-4 h-4" />,
                };
            case 'confirmed':
                return {
                    color: OrderStatusColors[status.toLowerCase()],
                    icon: <AlertCircle className="w-4 h-4" />,
                };
            case 'cancelled':
                return {
                    color: OrderStatusColors[status.toLowerCase()],
                    icon: <CircleX className="w-4 h-4" />,
                };
            case 'refunded':
                return {
                    color: OrderStatusColors[status.toLowerCase()],
                    icon: <IndianRupee className="w-4 h-4" />,
                };
            case 'failed':
                return {
                    color: OrderStatusColors[status.toLowerCase()],
                    icon: <CircleX className="w-4 h-4" />,
                };
            default:
                return {
                    color: OrderStatusColors[status.toLowerCase()],
                    icon: <Package className="w-4 h-4" />,
                };
        }
    };

    const config = getStatusConfig(status);

    return (
        <div className={`inline-flex items-center gap-1.5 !px-3 !py-1.5 rounded-full text-sm font-medium common_border ${config.color} transition-all duration-200`}>
            {config.icon}
            <span className="capitalize">{status}</span>
        </div>
    );
};

const OrderTracking: React.FC<{ items: OrderData['data']['order_items'] }> = ({ items }) => {
    const trackingSteps = [
        { id: '1', title: 'Order Placed', status: 'completed', icon: <ShoppingBag className="w-5 h-5" /> },
        { id: '2', title: 'Processing', status: 'completed', icon: <Clock className="w-5 h-5" /> },
        { id: '3', title: 'Confirmed', status: 'current', icon: <CheckCircle className="w-5 h-5" /> },
        { id: '4', title: 'Shipped', status: 'pending', icon: <Truck className="w-5 h-5" /> },
        { id: '5', title: 'Delivered', status: 'pending', icon: <Package className="w-5 h-5" /> },
    ];

    return (
        <div className="common_bg_color common_border rounded-xl shadow-sm !p-6">
            <p className="text-lg font-semibold !mb-6 flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                Order Tracking
            </p>

            <div className="!space-y-6">
                {items.map((item, index) => (
                    <div key={item.id} className=" relative common_bg_color rounded-md common_border">

                        <div className="rounded-lg !p-4">
                            <div className="flex items-start justify-between !mb-3">
                                <div>
                                    <h4 className="font-bold">{item.item_metadata.name}</h4>
                                    <p className="text-sm">SKU: {item.item_metadata.sku}</p>
                                </div>
                                <StatusBadge status={item.order_status.title} />
                            </div>

                            <div className="flex items-center gap-4 text-sm ">
                                <span>Qty: {item.item_quantity}</span>
                                <span>•</span>
                                <span>₹{item.total_item_amount}</span>
                                <span>•</span>
                                <span>Seller: {item.seller.first_name} {item.seller.last_name}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ProductCard: React.FC<{ item: OrderData['data']['order_items'][0] }> = ({ item }) => {
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedDisplayImage, setSelectedDisplayImage] = useState<string | any>();
    const mainImage = item.item_metadata.images.find(img => img.main_image) || item.item_metadata.images[0];
    useEffect(() => {
        // default display should be main image
        setSelectedDisplayImage(mainImage?.src);
        // also set selectedImage index to the main image index
        const mainIndex = item.item_metadata.images.findIndex(img => img.main_image);
        if (mainIndex !== -1) {
            setSelectedImage(mainIndex);
        }
    }, [item]);

    console.log(item, "mainImage");

    return (
        <div className="overflow-hidden transition-shadow duration-300">
            <div className="!p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Product Images */}
                    <div className="lg:w-1/3">
                        <div className=" rounded-lg overflow-hidden !mb-4">
                            <FallbackImage
                                src={selectedDisplayImage}
                                alt={item.item_metadata.name}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                defaultSrc={mainImage?.src}
                                height={400}
                                width={400}
                            />
                        </div>
                        <div className="flex gap-2 overflow-x-auto !pb-2">
                            {item.item_metadata.images.slice(0, 4).map((image, index) => (
                                <button
                                    key={image.id}
                                    onClick={() => {
                                        setSelectedImage(index);
                                        setSelectedDisplayImage(image.src);
                                    }}
                                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${selectedImage === index ? 'border-blue-600' : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <img
                                        src={image.src}
                                        alt={`${image.name} ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Product Details */}
                    <div className="lg:w-2/3">
                        <div className="flex items-start justify-between !mb-4">
                            <div>
                                <h3 className="text-xl font-semibold  !mb-1">{item.item_metadata.name}</h3>
                                <p className="text-sm ">SKU: {item.item_metadata.sku}</p>
                            </div>
                            {/* <StatusBadge status={item.order_status.title} /> */}
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 !mb-6">
                            <div className="text-center !p-1 justify-center items-center common_bg_color common_border rounded-lg flex-row flex gap-2">
                                <span className="text-sm ">MRP: </span>
                                <span className="font-semibold ">₹{item.item_metadata.mrp}</span>
                            </div>
                            <div className="text-center !p-1 justify-center items-center common_bg_color common_border rounded-lg flex-row flex gap-2">
                                <span className="text-sm ">Quantity: </span>
                                <span className="font-semibold ">{item.item_quantity}</span>
                            </div>
                            <div className="text-center !p-1 justify-center items-center common_bg_color common_border rounded-lg flex-row flex gap-2">
                                <span className="text-sm ">Shipping: </span>
                                <span className="font-semibold ">₹{item.item_metadata.shipping}</span>
                            </div>
                            <div className="text-center !p-1 justify-center items-center common_bg_color common_border rounded-lg flex-row flex gap-2">
                                <span className="text-sm ">Total: </span>
                                <span className="font-semibold text-green-600">₹{item.total_item_amount}</span>
                            </div>
                        </div>

                        {/* Categories */}
                        <div className="!mb-4">
                            <p className="text-sm font-medium !mb-2">Categories</p>
                            <div className="flex flex-wrap gap-2">
                                {item.item_metadata.categories.map((category, index) => (
                                    <span
                                        key={index}
                                        className="!px-3 !py-1  rounded-md text-sm common_border"
                                    >
                                        {category}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Attributes */}
                        <div className="!mb-6">
                            <p className="text-sm font-medium !mb-3">Product Attributes</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {item.item_metadata.attributes.map((attr, index) => (
                                    <div key={index} className="flex items-center justify-between !p-2 common_bg_color common_border rounded-lg">
                                        <span className="text-sm font-medium">{attr.name}:</span>
                                        {(attr.name.toLowerCase() === 'color' || attr.name.toLowerCase() === 'colour') ? (
                                            <span className="flex space-x-2">
                                                {attr.values.map((hex, i) => (
                                                    <span
                                                        key={i}
                                                        title={hex}
                                                        className="w-6 h-6 rounded-md border"
                                                        style={{ backgroundColor: hex }}
                                                    />
                                                ))}
                                            </span>
                                        ) : (
                                            <span className="text-sm">{attr.values.join(', ')}</span>
                                        )}

                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Seller Info */}
                        <div className=" rounded-md common_bg_color common_border !p-4">
                            <p className="text-sm font-medium !mb-2">Seller Information</p>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-bold ">
                                        {item.seller.sellerProfile?.business_name || `${item.seller.first_name} ${item.seller.last_name}`}
                                    </p>
                                    <div className='flex items-center gap-2'>
                                        <span className="text-sm">{item.seller.email}</span>
                                        <span>{`|`}</span>
                                        {item.seller.phone_no && <span className="text-sm">{item.seller.phone_no}</span>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AddressCard: React.FC<{ title: string; address: any }> = ({ title, address }) => {
    return (
        <div className="common_border common_bg_color rounded-xl shadow-sm !p-6">
            <p className="text-lg font-semibold !mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                {title}
            </p>
            <div className="space-y-2">
                <p className="font-medium">{address.first_name} {address.last_name}</p>
                <p className="">{address.address1}</p>
                <p className="">{address.city}, {address.state} - {address.pincode}</p>
                <p className=" flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    {address.mobile_no}
                </p>
                <span className="inline-block !px-4 !py-1  text-xs rounded-full common_bg_color common_border capitalize">
                    {address.type}
                </span>
            </div>
        </div>
    );
};

const AdminOrderDetailsPage: React.FC = () => {
    // const [orderData] = useState<any>({
    //     "success": true,
    //     "message": "Order details.",
    //     "data": {
    //         "payment_status": "paid",
    //         "amount": "3867",
    //         "order_date": "2025-08-18T13:30:00.223Z",
    //         "customer": {
    //             "first_name": "Anikat Test",
    //             "last_name": "Biswas",
    //             "email": "aniketbiswas200123@gmail.com",
    //             "phone_no": "9999999998"
    //         },
    //         "order_items": [
    //             {
    //                 "id": "330",
    //                 "item_quantity": 1,
    //                 "item_metadata": {
    //                     "id": "71",
    //                     "name": "Thumbelina",
    //                     "sku": "63293587",
    //                     "mrp": "549",
    //                     "shipping": "69",
    //                     "tax": 4,
    //                     "categories": [
    //                         "Toys & Baby Products",
    //                         "Dolls & Action Figures"
    //                     ],
    //                     "attributes": [
    //                         {
    //                             "name": "Brand",
    //                             "values": [
    //                                 "Decathlon"
    //                             ]
    //                         },
    //                         {
    //                             "name": "Size",
    //                             "values": [
    //                                 "X"
    //                             ]
    //                         },
    //                         {
    //                             "name": "Material",
    //                             "values": [
    //                                 "Nylon"
    //                             ]
    //                         },
    //                         {
    //                             "name": "Gender ",
    //                             "values": [
    //                                 "Kids"
    //                             ]
    //                         },
    //                         {
    //                             "name": "Colour",
    //                             "values": [
    //                                 "#6e6800"
    //                             ]
    //                         }
    //                     ],
    //                     "seller_id": "39",
    //                     "images": [
    //                         {
    //                             "id": "248",
    //                             "name": "f357f894-b109-4560-9129-6bfc61604324-1754378809121.jpg",
    //                             "src": "http://192.168.1.4:5050/uploads/products/71/f357f894-b109-4560-9129-6bfc61604324-1754378809121.jpg",
    //                             "main_image": false
    //                         },
    //                         {
    //                             "id": "249",
    //                             "name": "c8aef152-4500-476d-9919-066b6df463c6-1754378809139.jpg",
    //                             "src": "http://192.168.1.4:5050/uploads/products/71/c8aef152-4500-476d-9919-066b6df463c6-1754378809139.jpg",
    //                             "main_image": false
    //                         },
    //                         {
    //                             "id": "275",
    //                             "name": "c905be48-86d1-4152-be34-2cc1dae3acb5-1754906573476.png",
    //                             "src": "http://192.168.1.4:5050/uploads/products/71/c905be48-86d1-4152-be34-2cc1dae3acb5-1754906573476.png",
    //                             "main_image": true
    //                         }
    //                     ]
    //                 },
    //                 "total_item_amount": "618",
    //                 "seller_id": "39",
    //                 "seller": {
    //                     "first_name": "Anikat Test",
    //                     "last_name": "Biswas",
    //                     "email": "aniketbiswas200123@gmail.com",
    //                     "phone_no": "9999999998",
    //                     "sellerProfile": {
    //                         "business_name": "Bzbzn",
    //                         "business_tag": "Bsbs"
    //                     }
    //                 },
    //                 "order_status": {
    //                     "id": "5",
    //                     "title": "delivered"
    //                 }
    //             }
    //         ],
    //         "order_details": {
    //             "order_amount": "3867",
    //             "billing": {
    //                 "metadata": {
    //                     "address1": "Doltala susjkndkjvnkjvn skdjnvkjv kdfvjfnvkjf vkjfd nvfknvf vfdjk vdk",
    //                     "first_name": "Aniket",
    //                     "last_name": "Kumar Biswas",
    //                     "mobile_no": 2356989856,
    //                     "city": "North 24 Parganas",
    //                     "state": "West Bengal",
    //                     "landmark": "",
    //                     "pincode": 700132,
    //                     "type": "work"
    //                 }
    //             },
    //             "shipping": {
    //                 "metadata": {
    //                     "address1": "Doltala susjkndkjvnkjvn skdjnvkjv kdfvjfnvkjf vkjfd nvfknvf vfdjk vdk",
    //                     "first_name": "Aniket",
    //                     "last_name": "Kumar Biswas",
    //                     "mobile_no": 2356989856,
    //                     "city": "North 24 Parganas",
    //                     "state": "West Bengal",
    //                     "landmark": "",
    //                     "pincode": 700132,
    //                     "type": "work"
    //                 }
    //             }
    //         }
    //     }
    // });

    const router = useRouter();
    const [orderData, setOrderData] = useState<OrderData | any>();
    const orderID = useParams().orderdetails;
    const searchParams = useSearchParams();
    const orderItemsId = searchParams?.get("oid");
    console.log({ orderID, orderItemsId }, "hfdsfhsdfhg");

    const getOrderDetails = async () => {
        try {
            if (orderID && orderItemsId) {
                const res = await get(`/orders/${orderID}`);
                if (res?.data?.success) {
                    const orderdata = res?.data?.data;
                    console.log(orderdata, "orderdata");
                    const orderItems = orderdata?.order_items?.filter((item: any) => item?.id === orderItemsId);
                    console.log(orderItems, "orderItemssss");
                    setOrderData({ success: true, "message": "Order details.", data: { ...orderdata, order_items: orderItems } });
                    console.log({ success: true, "message": "Order details.", data: { ...orderdata, order_items: orderItems } }, "sdjbksdhufwhurwehuruiwoer");
                }
            }

        } catch (error: any) {
            console.log(error.response.data.message);
        }
    };

    useEffect(() => {
        if (orderID && orderItemsId) {
            getOrderDetails();
            // alert(orderID)
        }
    }, [orderID, orderItemsId]);

    if (!orderData?.success) {
        return (
            <div className="min-h-screen common_bg_color rounded-md flex items-center justify-center">
                <div className="text-center">
                    <Package className="w-16 h-16 !mx-auto !mb-4" />
                    <h2 className="text-xl font-semibold !mb-2">Order Not Found</h2>
                    <p className="">The requested order could not be loaded.</p>
                </div>
            </div>
        );
    }

    const { data } = orderData;

    return (
        <div className="min-h-screen">
            <div className="!mx-auto">
                {/* Header */}
                <div className="!mb-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="heading font-bold">Order Details</h1>
                            <p className="">Manage and track order information</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-2">
                    {/* Main Content */}
                    <div className="xl:col-span-2 !space-y-2">
                        {/* Order Items */}
                        <div className="common_bg_color rounded-xl shadow-sm common_border !p-6">
                            <p className="text-xl font-semibold flex items-center gap-2">
                                <ShoppingBag className="w-5 h-5 text-blue-600" />
                                Ordered Item
                            </p>
                            {data.order_items.map((item: any) => (
                                <ProductCard key={item.id} item={item} />
                            ))}
                        </div>
                        {/* Order Summary */}
                        <div className="common_bg_color rounded-xl shadow-sm common_border !p-6">
                            <p className="text-xl font-semibold !mb-3 flex items-center gap-2">
                                <Package className="w-5 h-5 text-blue-600" />
                                Order Summary
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 !mb-6">
                                <div className="text-center !p-4 rounded-lg common_border">
                                    <CreditCard className="w-8 h-8 text-green-600 !mx-auto !mb-2" />
                                    <p className="text-sm ">Payment Status</p>
                                    <p className="font-semibold text-green-600 capitalize">{data.payment_status}</p>
                                </div>
                                <div className="text-center !p-4  rounded-lg common_border">
                                    <Package className="w-8 h-8 text-blue-600 !mx-auto !mb-2" />
                                    <p className="text-sm ">Total Amount</p>
                                    <p className="font-semibold text-blue-600">₹{data.amount}</p>
                                </div>
                                <div className="text-center !p-4  rounded-lg common_border">
                                    <Calendar className="w-8 h-8 text-purple-600 !mx-auto !mb-2" />
                                    <p className="text-sm ">Order Date</p>
                                    <p className="font-semibold text-purple-600">
                                        {new Date(data.order_date).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="text-center !p-4  rounded-lg common_border">
                                    <ShoppingBag className="w-8 h-8 text-orange-600 !mx-auto !mb-2" />
                                    <p className="text-sm">Items</p>
                                    <p className="font-semibold text-orange-600">{data.order_items.length}</p>
                                </div>
                            </div>

                            <div className="">
                                <p className="font-medium !mb-3 flex items-center gap-2">
                                    <User className="w-4 h-4" />
                                    Customer Information
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-center gap-3 !p-3 common_bg_color common_border rounded-lg">
                                        <User className="w-5 h-5 " />
                                        <div>
                                            <p className="font-medium ">
                                                {data.customer.first_name} {data.customer.last_name}
                                            </p>

                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 !p-3 common_bg_color common_border rounded-lg">
                                        <Mail className="w-5 h-5 " />
                                        <div>
                                            <p className="font-medium ">{data.customer.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 !p-3 common_bg_color common_border rounded-lg">
                                        <Phone className="w-5 h-5 " />
                                        <div>
                                            <p className="font-medium ">{data.customer.phone_no}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>


                    </div>

                    {/* Sidebar */}
                    <div className="!space-y-2">
                        {/* Order Tracking */}
                        <OrderTracking items={data.order_items} />

                        {/* Addresses */}
                        <AddressCard
                            title="Billing Address"
                            address={data.order_details.billing.metadata}
                        />
                        <AddressCard
                            title="Shipping Address"
                            address={data.order_details.shipping.metadata}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOrderDetailsPage;