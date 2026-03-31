'use client';

import AuthGuard from '@/components/adminComponents/AuthGuard';
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { FileText, Package, Radio, UserRound } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { get, put } from '@/lib/api';
import { _ERROR } from '@/lib/toastStyles';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import defaultImage from "../../../../src/assets/images/default_image.jpg";
import profileimg from "../../../assets/images/profile.jpg";
import { convertDateToTimestamp, convertToIndianNumberSystem, formatIndianCurrency2, formatSmartDateTime, formatXAxisLabel, } from '@/lib/common';
import { OrderStatusColors } from '@/lib/seed.enum';
import DateRangePickerComp from '@/components/adminComponents/DatePicker';
import ApexChart from '@/components/adminComponents/AdminWalletChart';
import { ApexOptions } from 'apexcharts';
import dayjs from "dayjs"
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';

export default function Dashboard() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <DashboardContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const tab = [
    { key: 'top_selling_products', label: 'Top Selling Products' },
    { key: 'most_popular_products', label: 'Most Popular Products' },
];
const column1 = [
    { key: 'product', label: 'Product' },
    { key: 'price', label: 'Price' },
    { key: 'sold', label: 'Sold' },
    { key: 'ratings', label: 'Ratings' },
];
const column2 = [
    { key: 'product', label: 'Product' },
    { key: 'price', label: 'Price' },
    { key: 'sold', label: 'Sold' },
    { key: 'ratings', label: 'Ratings' },
];

const DashboardContent = () => {
    const { theme } = useThemeContext();
    const [totalList, setTotalList] = useState<any>(0);
    const [topSeller, setTopSeller] = useState<any>(null);
    const [topBuyer, setTopBuyer] = useState<any>(null);
    const [topSellingProducts, setTopSellingProducts] = useState<any>(null);
    const [mostPopularList, setMostPopularList] = useState<any>(null);
    const [activeTab, setActiveTab] = useState(tab[0].key);
    const [recentOrders, setRecentOrders] = useState<any>(null);
    const [walletSummary, setWalletSummary] = useState<any>(null);
    const [adminRevenueGraph, setAdminRevenueGraph] = useState<any>(null);
    const [newUserGraph, setNewUserGraph] = useState<any>(null);
    const [dateRange, setDateRange] = useState<{ startDate: string; endDate: string } | null | any>(null);
    const [dateRange2, setDateRange2] = useState<{ startDate: string; endDate: string } | null | any>(null);
    const [timeRange, setTimeRange] = useState<'daily' | 'weekly' | 'monthly' | 'yearly' | null>('yearly');

    const fetchDashboardData = async () => {
        try {
            const fetchTotal = await get('/dashboard/total');
            const total = fetchTotal?.data?.data;
            if (total) {
                setTotalList(total);
            }
            const fetchTop = await get('/dashboard/top');
            const top = fetchTop?.data?.data;
            if (top) {
                setTopSeller(top.TopSeller);
                setTopBuyer(top.TopBuyer);
            }
        } catch (err) {
            _ERROR('Failed to fetch data.');
        }
    };

    const fetchProductLists = async () => {
        try {
            const productList: any = await get("/dashboard/product-list")
            const sellingProducts = productList?.data?.data?.TopSellingProducts;
            const popularProducts = productList?.data?.data?.MostPopularList;
            if (sellingProducts && popularProducts) {
                setTopSellingProducts(sellingProducts);
                setMostPopularList(popularProducts)
            }
            const orders: any = await get("/dashboard/recent-orders")
            const recentOrders = orders?.data?.data
            if (recentOrders) {
                setRecentOrders(recentOrders);
            }
        } catch (err) {
            _ERROR('Failed to fetch product list.');
        }
    }

    const fetchWalletSummary = async (range?: { startDate: string; endDate: string }) => {
        try {
            let res: any;
            if (range?.startDate && range?.endDate) {
                res = await put('/wallet/admin', range);
            } else {
                res = await put('/wallet/admin');
            }

            const Summary = res?.data?.data?.Summary;
            if (Summary) {
                setWalletSummary(Summary);
                setAdminRevenueGraph(res?.data?.data?.Graph)
            }
        } catch (err) {
            _ERROR('Failed to fetch wallet summary');
        }
    };

    const fetchUsersGraph = async (
        type: 'daily' | 'weekly' | 'monthly' | 'yearly',
        range?: { startDate: string; endDate: string }
    ) => {
        try {
            const shouldUseRange = !!(range?.startDate && range?.endDate);

            const payload: {
                type: string;
                startDate?: string;
                endDate?: string;
            } = { type };

            if (shouldUseRange) {
                payload.startDate = range!.startDate;
                payload.endDate = range!.endDate;
            }

            const res = await put('/dashboard/users-graph', payload);
            if (res) {
                setNewUserGraph(res?.data?.data?.graph);
            }
        } catch (err) {
            _ERROR('Failed to fetch user data');
        }
    };


    useEffect(() => {
        fetchDashboardData()
        fetchProductLists()
        fetchWalletSummary()
    }, [])

    useEffect(() => {
        if (timeRange || (dateRange?.startDate && dateRange?.endDate)) {
            fetchUsersGraph(
                timeRange ?? 'daily',
                dateRange ?? undefined
            );
        }
    }, [timeRange, dateRange]);

    const [showPicker, setShowPicker] = useState(false);
    const handleDateApply = (range: { startDate: string; endDate: string }) => {
        setDateRange(range);
        setDateRangeModalOpen(false)
        setTimeRange(null)
        // fetchWalletSummary(range);
    };

    const handleTimeRangeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedType = e.target.value as 'daily' | 'weekly' | 'monthly' | 'yearly';
        setTimeRange(selectedType);
        setDateRange(null);
    };

    const [showPicker2, setShowPicker2] = useState(false);
    const handleDateApply2 = (range: { startDate: string; endDate: string }) => {
        setDateRange2(range);
        fetchWalletSummary(range);
        setDateRangeModalOpen2(false)
    };


    const renderTable = () => {
        let columns: any[] = [];
        let data: any[] = [];

        if (activeTab === 'top_selling_products') {
            columns = column1;
            data = topSellingProducts
        } else if (activeTab === 'most_popular_products') {
            columns = column2;
            data = mostPopularList
        }

        return (
            <div className={`adminCard_table admindashboardrecentordertable !bg-transparent`} >
                <table className={`table  !bg-transparent`} >
                    <thead className={` !bg-transparent`}>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key} className={` !bg-transparent`}>{col.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data && data.length > 0 ? (
                            data.map((row, index) => (
                                <tr key={row.id || index}>
                                    {
                                        activeTab === 'top_selling_products' ? (
                                            <>
                                                <td>
                                                    <div className="flex items-center  gap-3">
                                                        <FallbackImage src={row?.image} defaultSrc={defaultImage} height={50} width={50} className='!w-[40px] !h-[40px] !m-0 rounded-full' />
                                                        <span className='text-left common_text_color' >{row?.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {`₹${row.mrp}`}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {row.totalUnitsSold}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {row.average_rating}
                                                    </span>
                                                </td>

                                            </>
                                        ) : (
                                            <>
                                                <td>
                                                    <div className="flex items-center  gap-3">
                                                        <FallbackImage src={row?.image} defaultSrc={defaultImage} height={50} width={50} className='!w-[40px] !h-[40px] !m-0 rounded-full' />
                                                        <span className='text-left common_text_color'>{row?.name}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {`₹${row.mrp}`}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {row.totalUnitsSold}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className='common_text_color'>
                                                        {row.average_rating}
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
            </div >
        );
    };


    const getFirstDayOfMonth = () => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    };
    const getToday = () => new Date();

    const xMin = dateRange2?.startDate
        ? new Date(dateRange2.startDate).getTime()
        : getFirstDayOfMonth().getTime();

    const xMax = dateRange2?.endDate
        ? new Date(dateRange2.endDate).getTime()
        : getToday().getTime();
    const xMin2 = dateRange?.startDate
        ? new Date(dateRange.startDate).getTime()
        : getFirstDayOfMonth().getTime();

    const xMax2 = dateRange?.endDate
        ? new Date(dateRange.endDate).getTime()
        : getToday().getTime();

    const adminRevenueOptions = useMemo<ApexOptions>(() => ({
        chart: {
            id: 'wallet-earnings',
            type: 'bar',
            height: 350,
            toolbar: { show: false },
            zoom: { enabled: false },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: '8px',
                borderRadius: 2,
                borderRadiusApplication: 'end',
                borderRadiusWhenStacked: 'last',
            },
        },
        colors: ['#999898', '#2B96D5', '#FF4500'],
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 5 },
        title: {
            text: '',
            align: 'left',
            style: { color: theme === 'dark' ? '#fff' : '#000' },
        },
        markers: { size: 1 },
        xaxis: {
            type: 'datetime',
            min: xMin,
            max: xMax,
            labels: {
                style: {
                    colors: theme === "dark" ? "#fff" : "#000",
                    fontSize: '12px',
                    fontWeight: 600,
                },
            },
        },
        yaxis: {
            labels: {
                formatter: (val) => `₹${convertToIndianNumberSystem(val)}`,
                style: {
                    colors: theme === "dark" ? "#fff" : "#000",
                    fontSize: '12px',
                    fontWeight: 600,
                },
            },
        },
        legend: {
            show: true,
            position: 'bottom',
            horizontalAlign: 'left',
            labels: {
                colors: theme === "dark" ? "#fff" : "#000",
                useSeriesColors: false,
            },
        },
        tooltip: {
            theme: theme === 'dark' ? 'dark' : 'light',
            style: {
                fontSize: '13px',
            },
            marker: {
                fillColors: ['#999898', '#2B96D5', '#FF4500'],
            },
            y: {
                formatter: (val: number) => `₹${val.toFixed(2)}`,
                title: {
                    formatter: (seriesName: string) => `${seriesName}:`,
                },
            },
        },
        fill: { type: 'gradient' },
    }), [theme, xMin, xMax]); // only re-create when these change

    const adminRevenueSeries = useMemo(
        () =>
            adminRevenueGraph
                ? [
                    {
                        name: "Total Commission",
                        data: adminRevenueGraph.map((g: any) => [
                            new Date(g.date).getTime(),
                            g.totalCommission,
                        ]),
                    },
                    {
                        name: "Earning With Commission",
                        data: adminRevenueGraph.map((g: any) => [
                            new Date(g.date).getTime(),
                            g.totalEarningWithCommission,
                        ]),
                    },
                    {
                        name: "Earning Without Commission",
                        data: adminRevenueGraph.map((g: any) => [
                            new Date(g.date).getTime(),
                            g.totalEarningWithoutCommission,
                        ]),
                    },
                ]
                : [],
        [adminRevenueGraph]
    );



    // const newUserSeries = useMemo(
    //     () => [
    //         {
    //             name: "Total users",
    //             data:
    //                 newUserGraph?.map((g: any) => {
    //                     if (timeRange === "daily") {
    //                         // keep timestamp for datetime axis
    //                         return { x: new Date(g.date).getTime(), y: g.users };
    //                     }
    //                     if (timeRange === "weekly") {
    //                         return { x: dayjs(g.date).format("ddd"), y: g.users };
    //                     }
    //                     if (timeRange === "monthly") {
    //                         return { x: dayjs(g.date).format("MMM"), y: g.users };
    //                     }
    //                     if (timeRange === "yearly") {
    //                         return { x: dayjs(g.date).format("YYYY"), y: g.users };
    //                     }
    //                     return { x: g.date, y: g.users };
    //                 }) || [],
    //         },
    //     ],
    //     [newUserGraph, timeRange]
    // );



    // const newUserOptions: ApexOptions = useMemo(
    //     () => ({
    //         chart: {
    //             id: "new-users",
    //             type: "bar",
    //             height: 350,
    //             toolbar: { show: false },
    //             zoom: { enabled: false },
    //         },
    //         plotOptions: {
    //             bar: {
    //                 horizontal: false,
    //                 columnWidth: "20%",
    //                 borderRadius: 2,
    //                 borderRadiusApplication: "end",
    //                 borderRadiusWhenStacked: "last",
    //             },
    //         },
    //         colors: ["#2B96D5"],
    //         dataLabels: { enabled: false },
    //         stroke: { curve: "smooth", width: 3 },
    //         title: {
    //             text: "New Users",
    //             align: "left",
    //             style: { color: theme === "dark" ? "#A5A5A5" : "#999898" },
    //         },
    //         markers: { size: 4 },

    //         // 👇 dynamic axis type
    //         xaxis:
    //             timeRange === "daily"
    //                 ? {
    //                     type: "datetime",
    //                     min: xMin2,
    //                     max: xMax2,
    //                     labels: {
    //                         datetimeUTC: false,
    //                         datetimeFormatter: {
    //                             hour: "HH:mm",
    //                         },
    //                     },
    //                 }
    //                 : {
    //                     type: "category",
    //                     labels: {
    //                         style: {
    //                             colors: theme === "dark" ? "#A5A5A5" : "#999898",
    //                             fontSize: "12px",
    //                             fontWeight: 600,
    //                         },
    //                     },
    //                 },

    //         yaxis: {
    //             labels: {
    //                 formatter: (val) => `${Math.round(val)}`,
    //                 style: {
    //                     colors: theme === "dark" ? "#A5A5A5" : "#999898",
    //                     fontSize: "12px",
    //                     fontWeight: 600,
    //                 },
    //             },
    //         },
    //         legend: {
    //             show: true,
    //             position: "bottom",
    //             horizontalAlign: "left",
    //             labels: {
    //                 colors: theme === "dark" ? "#A5A5A5" : "#999898",
    //                 useSeriesColors: false,
    //             },
    //         },
    //         tooltip: {
    //             theme: theme === "dark" ? "dark" : "light",
    //             x: {
    //                 format:
    //                     timeRange === "daily"
    //                         ? "dd MMM HH:mm"
    //                         : timeRange === "weekly"
    //                             ? "ddd"
    //                             : timeRange === "monthly"
    //                                 ? "MMM"
    //                                 : "yyyy",
    //             },
    //             y: {
    //                 formatter: (val) => `${convertToIndianNumberSystem(val)}`,
    //                 title: {
    //                     formatter: (seriesName: string) => `${seriesName}:`,
    //                 },
    //             },
    //         },
    //         fill: { type: "gradient" },
    //     }),
    //     [theme, timeRange, xMin2, xMax2]
    // );



    const newUserSeries = useMemo(() => [
        {
            name: "Total users",
            data:
                newUserGraph?.map((g: any) => {
                    if (timeRange === "daily") {
                        return { x: dayjs((new Date(g.date).getTime())).format("h A"), y: g.users };
                    }
                    if (timeRange === "weekly") {
                        return { x: dayjs(g.date).format("ddd"), y: g.users };
                    }
                    if (timeRange === "monthly") {
                        return { x: dayjs(g.date).format("MMM"), y: g.users };
                    }
                    if (timeRange === "yearly") {
                        return { x: g.date, y: g.users };
                    }
                    return { x: dayjs(g.date).format("MMM D"), y: g.users };
                    // return { x: dayjs(g.date).format("MMM"), y: g.users };
                }) || [],
        },
    ], [newUserGraph, timeRange]);

    console.log(newUserSeries, "newUserSeries")


    const newUserOptions: ApexOptions = useMemo(() => ({
        chart: {
            id: "new-users",
            type: "bar",
            height: 350,
            toolbar: { show: false },
            zoom: { enabled: false },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: "15%",
                borderRadius: 2,
                borderRadiusApplication: "end",
                borderRadiusWhenStacked: "last",
            },
        },
        colors: ["#2B96D5"],
        dataLabels: { enabled: false },
        stroke: { curve: "smooth", width: 3 },
        title: {
            text: "",
            align: "left",
            style: { color: theme === "dark" ? "#A5A5A5" : "#999898" },
        },
        markers: { size: 4 },

        xaxis:
        {
            type: "category",
            // min: xMin2,
            // max: xMax2,
            labels: {
                datetimeUTC: false,
                // formatter: (val: string) => dayjs(val).format("HH:mm"), 
                formatter: (val: string) => val,
                style: {
                    colors: theme === "dark" ? "#fff" : "#000",
                    fontSize: "12px",
                    fontWeight: 600,
                },
            },
        },

        yaxis: {
            labels: {
                formatter: (val) => `${Math.round(val)}`,
                style: {
                    colors: theme === "dark" ? "#fff" : "#000",
                    fontSize: "12px",
                    fontWeight: 600,
                },
            },
        },
        legend: {
            show: true,
            position: "bottom",
            horizontalAlign: "left",
            labels: {
                colors: theme === "dark" ? "#fff" : "#000",
                useSeriesColors: false,
            },
        },
        tooltip: {
            theme: theme === "dark" ? "dark" : "light",
            style: {
                fontSize: "13px",
                fontFamily: undefined,
            },
            marker: {
                fillColors: ["#2B96D5"],
            },
            y: {
                formatter: (val) => `${convertToIndianNumberSystem(val)}`,
                title: {
                    formatter: (seriesName: string) => `${seriesName}:`,
                },
            },
        },
        fill: { type: "gradient" },
    }), [theme, timeRange, xMin2, xMax2]);








    const [dateRangeModalOpen, setDateRangeModalOpen] = useState(false);
    const [dateRangeModalOpen2, setDateRangeModalOpen2] = useState(false);

    const [IsNiceTabActive, setIsNiceActive] = useState(false);


    return (
        <>
            <AdminLayout>
                <div className=' adminDashboardContainer'>
                    <div className="">
                        <span className='heading'>Dashboard</span>
                    </div>
                    <div className='flex flex-col justify-around adminDashboardSubContainer'>
                        {/* <div className='flex flex-col lg:flex-row md:flex-row  sm:flex-row   w-full mb-0! justify-between gap-2 '> */}
                        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-4'>
                            <div className={`cardbox backdrop-blur-2xl !mb-1 lg:!mb-[25px] w-full py-8! ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <div className="flex items-center rounded-md gap-2">
                                    <div className="bg-[#2B96D5] rounded-full h-15 w-15 flex items-center justify-center">
                                        <UserRound className='w-8 h-8 text-white' />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-2xl font-semibold m-0! common_text_color">
                                            {totalList?.TotalUsers || '0'}
                                        </p>
                                        <p className="m-0! text-[12px] leading-[1.2]">
                                            Total Users
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className={`cardbox backdrop-blur-2xl !mb-1 lg:!mb-[25px]   w-full py-8! ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <div className="flex items-center rounded-md gap-2">
                                    <div className="bg-[#2B96D5] rounded-full h-15 w-15 flex items-center justify-center">
                                        <FileText className='w-8 h-8 text-white' />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-2xl font-semibold m-0! common_text_color">
                                            {totalList?.TotalOrders || '0'}
                                        </p>
                                        <p className="m-0! text-[12px] leading-[1.2]">
                                            Total Orders
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className={`cardbox backdrop-blur-2xl !mb-1 lg:!mb-[25px]  w-full py-8! ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <div className="flex items-center rounded-md gap-2">
                                    <div className="bg-[#2B96D5] rounded-full h-15 w-15 flex items-center justify-center">
                                        <Radio className='w-8 h-8 text-white' />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-2xl font-semibold m-0! common_text_color">
                                            {totalList?.LiveSellers || '0'}
                                        </p>
                                        <p className="m-0! text-[12px] leading-[1.2]">
                                            Live Sellers
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className={`cardbox backdrop-blur-2xl !mb-1 lg:!mb-[25px]  w-full py-8! ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <div className="flex items-center rounded-md gap-2">
                                    <div className="bg-[#2B96D5] rounded-full h-15 w-15 flex items-center justify-center">
                                        <Package className='w-8 h-8 text-white' />
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-2xl font-semibold m-0! common_text_color">
                                            {totalList?.TotalProducts || '0'}
                                        </p>
                                        <p className="m-0! text-[12px] leading-[1.2]">
                                            Total Products
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='flex flex-col lg:flex-row !mt-2 md:!mt-2  w-full mb-0! justify-between lg:gap-4'>
                            <div className={`cardbox w-full lg:w-[59%]! !mb-3 md:!mb-3 lg:!mb-[25px] ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <span className='common_text_color'>
                                    Top Sellers
                                </span>
                                <div className={`adminCard_table !bg-transparent`} >
                                    <table className={`table  !bg-transparent`} >
                                        <thead className={`!bg-transparent`}>
                                            <tr >
                                                <th className={`!bg-transparent`}  >
                                                    Seller
                                                </th>
                                                <th className={`!bg-transparent`}  >
                                                    Total Products
                                                </th>
                                                <th className={`!bg-transparent`}  >
                                                    Total Products Sold
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {topSeller && topSeller.length > 0 ? (
                                                topSeller.map((seller: any, index: number) => {
                                                    const imageSrc = seller.business_logo || defaultImage;
                                                    return (
                                                        <tr key={index}>
                                                            <td>
                                                                <div className="flex items-center gap-3">
                                                                    <FallbackImage
                                                                        src={imageSrc}
                                                                        defaultSrc={defaultImage}
                                                                        height={50}
                                                                        width={50}
                                                                        className="!w-[40px] !h-[40px] !m-0 rounded-full"
                                                                    />
                                                                    <span className="text-left common_text_color">{seller.business_name || "--"}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className='common_text_color'>
                                                                    {seller.totalProducts}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className='common_text_color'>
                                                                    {seller.totalItemsSold}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan={8} className="!text-center">
                                                        No Data Found
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>

                                    </table>
                                </div>
                            </div>

                            <div className={`cardbox w-full lg:w-[59%]!  !mb-3 md:!mb-3 lg:!mb-[25px] ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <span className='common_text_color'>
                                    Top Buyers
                                </span>
                                <div className={`adminCard_table admindashboardrecentordertable !bg-transparent`} >
                                    <table className={`table  !bg-transparent`} >
                                        <thead className={`!bg-transparent`} >
                                            <tr>
                                                <th className={`!bg-transparent`} >
                                                    User
                                                </th>
                                                <th className={`!bg-transparent`} >
                                                    Email
                                                </th>
                                                <th className={`!bg-transparent`} >
                                                    Total Orders
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {topBuyer && topBuyer.length > 0 ? (
                                                topBuyer.map((buyer: any, index: number) => {
                                                    const imageSrc = buyer.image || profileimg;
                                                    return (
                                                        <tr key={index}>
                                                            <td>
                                                                <div className="flex items-center gap-3">
                                                                    <FallbackImage
                                                                        src={imageSrc}
                                                                        defaultSrc={profileimg}
                                                                        height={50}
                                                                        width={50}
                                                                        className="!w-[40px] !h-[40px] !m-0 rounded-full"
                                                                    />
                                                                    <span className="text-left common_text_color">{buyer?.name || '--'}</span>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className='common_text_color'>
                                                                    {buyer.email}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span className='common_text_color'>
                                                                    {buyer.totalItemsBuyed}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan={8} className="!text-center">
                                                        No Data Found
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>


                        <div className='flex flex-col lg:flex-row !mt-2 md:!mt-2 w-full mb-0! justify-between lg:gap-4'>
                            <div className={`cardbox w-full lg:w-[59%]! !mb-3 md:!mb-3 lg:!mb-[25px] ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}
                                style={{ height: "-webkit-fill-available" }}>
                                <div className='mt-0!'>
                                    <div className="flex justify-between items-center">
                                        <span className='font-semibold common_text_color'>{`New Users`}</span>
                                        <div className="flex justify-end items-center !mb-2 gap-3">
                                            <select
                                                value={timeRange ?? ''}
                                                onChange={handleTimeRangeChange}
                                                className=" common_border rounded-full !px-3 !py-1.5 text-sm focus:outline-none "
                                            >
                                                <option value="daily">Daily</option>
                                                <option value="weekly">Weekly</option>
                                                <option value="monthly">Monthly</option>
                                                <option value="yearly">Yearly</option>
                                            </select>
                                            <div className="flex justify-end mb-3">
                                                <button
                                                    className="common_btn2 !py-[2px] !px-[15px]"
                                                    onClick={() => { setShowPicker(!showPicker); setDateRangeModalOpen(true) }}
                                                >
                                                    Select Range
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <CommonModal open={dateRangeModalOpen} onClose={() => { setShowPicker(false); setDateRangeModalOpen(false) }} title='Select Date' className='!w-auto'>
                                        <DateRangePickerComp onApply={handleDateApply} showPicker={showPicker} setShowPicker={setShowPicker} />
                                    </CommonModal>
                                    <ApexChart Series={newUserSeries} Options={newUserOptions} Type="area" />
                                </div>
                            </div>

                            <div className={`cardbox relative w-full lg:w-[39%]! !mb-3 md:!mb-3 lg:!mb-[25px] ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <div className='mt-0!'>
                                    <div className="flex justify-between items-center mb-3">
                                        <span className='font-semibold common_text_color'>{`Admin Revenue`}</span>
                                        <button
                                            className="common_btn2 !py-[2px] !px-[15px]"
                                            onClick={() => { setShowPicker2(!showPicker2); setDateRangeModalOpen2(true) }}
                                        >
                                            Select Range
                                        </button>
                                    </div>
                                    <CommonModal open={dateRangeModalOpen2} onClose={() => { setShowPicker2(false); setDateRangeModalOpen2(false) }} title='Select Date' className='!w-auto'>
                                        <DateRangePickerComp onApply={handleDateApply2} showPicker={showPicker2} setShowPicker={setShowPicker2} />
                                    </CommonModal>
                                    <ApexChart Series={adminRevenueSeries} Options={adminRevenueOptions} Type="bar" />
                                </div>
                                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5' >
                                    <div className="flex items-start rounded-md gap-2">
                                        <div className="bg-[#2B96D5] rounded-md h-8 w-8 flex items-center justify-center">
                                            <i className="fa-solid fa-wallet text-base text-white"></i>
                                        </div>
                                        <div className="flex flex-col">
                                            <p className="m-0! text-[12px] leading-[1.2]">
                                                Total Commission
                                            </p>
                                            <p className="text-base font-semibold mb-0! text-[13px] common_text_color">
                                                ₹{formatIndianCurrency2(walletSummary?.totalCommission)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start rounded-md gap-2">
                                        <div className="bg-[#2B96D5] rounded-md h-8 w-8 flex items-center justify-center">
                                            <i className="fa-solid fa-coins text-base text-white"></i>
                                        </div>
                                        <div className="flex flex-col">
                                            <p className="m-0! text-[12px] leading-[1.2]">
                                                Earnings With Commission
                                            </p>
                                            <p className="text-base font-semibold m-0! text-[13px] common_text_color">
                                                ₹{formatIndianCurrency2(walletSummary?.totalEarningWithCommission)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start rounded-md gap-2">
                                        <div className="bg-[#2B96D5] rounded-md h-8 w-8 flex items-center justify-center">
                                            <i className="fa-solid fa-money-bill text-base text-white"></i>
                                        </div>
                                        <div className="flex flex-col">
                                            <p className="m-0! text-[12px] leading-[1.2]">
                                                Earnings Without Commission
                                            </p>
                                            <p className="text-base font-semibold m-0! text-[13px] common_text_color">
                                                ₹{formatIndianCurrency2(walletSummary?.totalEarningWithoutCommission)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>


                        <div className='flex flex-col lg:flex-row !mt-2 md:!mt-2 w-full mb-0! justify-between lg:gap-4'>
                            <div className={`cardbox w-full lg:w-[66%]! h-[45vh]! !mb-3 md:!mb-3 lg:!mb-[25px] ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>

                                <div className="mt-6">
                                    <div className="flex mb-1! border-b border-[#FF4500]">
                                        {/* {tab.map((t) => (
                                            <button
                                                key={t.key}
                                                className={`
                                        relative px-5! py-1! font-medium
                                        rounded-t-[30px] transition-colors
                                        border-x-2 border-t-2 cursor-pointer
                                        ${activeTab === t.key
                                                        ? 'bg-[var(--sk-primary-color)] text-white border-[#FF4500]'
                                                        : 'bg-transparent text-gray-500 border-[#FF4500] hover:text-gray-700'
                                                    }`}
                                                onClick={() => setActiveTab(t.key)}
                                                style={{
                                                    clipPath: "polygon(15% 0, 85% 0, 100% 100%, 0% 100%);"
                                                }}
                                            >
                                                {t.label}
                                            </button>
                                        ))} */}
                                        <button onClick={() => setActiveTab("top_selling_products")}
                                            // className={`border !px-5 !py-2 bg-[var(--sk-primary-color)] text-white z-20 `}
                                            className={`nice_btn ${activeTab === "top_selling_products" ? "active" : ""}`}
                                        >
                                            Top Selling Product
                                        </button>
                                        <button onClick={() => setActiveTab("most_popular_products")}
                                            // className='border !px-5 !py-2 bg-[var(--sk-secondary-color)] text-white absolute left-[160px]'
                                            className={`nice_btn ${activeTab === "most_popular_products" ? "active" : ""}`}
                                        >
                                            Most Popular Product
                                        </button>
                                    </div>
                                    {renderTable()}
                                </div>
                            </div>

                            <div className={`cardbox w-full lg:w-[32%]! h-[45vh]! !mb-3 md:!mb-3 lg:!mb-[25px] admindashboardrecentordertable ${theme === "dark" ? "!bg-[#2727277c]" : ""}`}>
                                <span className='common_text_color'>
                                    Recent Orders
                                </span>
                                <div className={`adminCard_table admindashboardrecentordertable !bg-transparent`} >
                                    <table className={`table  !bg-transparent`} >
                                        <tbody>
                                            {recentOrders && recentOrders.length > 0 ? (
                                                recentOrders.map((orders: any, index: number) => {
                                                    return (
                                                        <tr key={index}>
                                                            <td className=''>
                                                                <div className='flex flex-col gap-2'>
                                                                    <div className='gap-2'>
                                                                        <span className='common_text_color'>
                                                                            {orders?.order?.customer?.first_name || orders?.order?.customer?.last_name
                                                                                ? `${orders?.order?.customer?.first_name || ''} ${orders?.order?.customer?.last_name || ''}`.trim()
                                                                                : '--'}
                                                                        </span>
                                                                        <span className='text-[12px] leading-[1.2] common_text_color'>
                                                                            {` (#${orders.order.order_id})`}
                                                                        </span>
                                                                    </div>
                                                                    <div className='flex flex-col'>
                                                                        <span className='text-[12px]'>
                                                                            {formatSmartDateTime(orders.order.order_date)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <div className='flex flex-col items-end'>
                                                                    <span className='common_text_color'>₹{orders.total_item_amount}</span>
                                                                    <span className={`${OrderStatusColors[orders.order_status.title.toLowerCase()] ||
                                                                        'bg-white text-black'} my-2! badge w-full capitalize `}>
                                                                        {orders?.order_status?.title}
                                                                    </span>
                                                                </div>

                                                            </td>

                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan={8} className="!text-center">
                                                        No Order Found
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </AdminLayout>
        </>
    )
}
