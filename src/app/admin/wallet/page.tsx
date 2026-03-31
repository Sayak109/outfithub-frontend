'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useEffect, useState } from 'react';
import { _ERROR } from '@/lib/toastStyles';
import { get, put } from '@/lib/api';
import ApexChart from '@/components/adminComponents/AdminWalletChart';
import DateRangePickerComp from '@/components/adminComponents/DatePicker';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { ApexOptions } from 'apexcharts';
import { convertToIndianNumberSystem } from '@/lib/common';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';

export default function WalletPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin']}>
                <WalletPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const WalletPageContent = () => {
    const [walletSummary, setWalletSummary] = useState<any>(null);
    const [graph, setGraph] = useState<any>(null);
    const [dateRange, setDateRange] = useState<{ startDate: string; endDate: string } | null>(null);
    const { theme } = useThemeContext();

    const [dateRangeModalOpen2, setDateRangeModalOpen2] = useState(false);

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
                setGraph(res?.data?.data?.Graph)
            }
        } catch (err) {
            _ERROR('Failed to fetch wallet summary');
        }
    };
    useEffect(() => {
        fetchWalletSummary()
    }, [])

    const handleDateApply = (range: { startDate: string; endDate: string }) => {
        setDateRange(range);
        fetchWalletSummary(range);
        setDateRangeModalOpen2(false)
    };

    const getFirstDayOfMonth = () => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    };
    const getToday = () => new Date();

    const xMin = dateRange?.startDate
        ? new Date(dateRange.startDate).getTime()
        : getFirstDayOfMonth().getTime();

    const xMax = dateRange?.endDate
        ? new Date(dateRange.endDate).getTime()
        : getToday().getTime();

    const options: ApexOptions = {
        chart: {
            id: 'wallet-earnings',
            type: 'line',
            height: 350,
            toolbar: { show: false },
            zoom: { enabled: false },
        },
        colors: ['#999898', '#2B96D5', '#FF4500'],
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3, },
        title: { text: 'Earnings', align: 'left', style: { color: theme === 'dark' ? '#A5A5A5' : '#999898' } },
        markers: { size: 4 },
        xaxis: {
            type: 'datetime',
            min: xMin,
            max: xMax,
            labels: {
                style: {
                    colors: theme === 'dark' ? '#A5A5A5' : '#999898',
                    fontSize: '12px',
                    fontWeight: 600,
                },
            },
        },
        yaxis: {
            labels: {
                formatter: (val) => `₹${convertToIndianNumberSystem(val)}`,
                style: {
                    colors: theme === 'dark' ? '#A5A5A5' : '#999898',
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
                colors: theme === 'dark' ? '#A5A5A5' : '#999898',
                useSeriesColors: false,
            },
        },
        tooltip: {
            theme: theme === 'dark' ? 'dark' : 'light',
            style: {
                fontSize: '13px',
                fontFamily: undefined,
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
        fill: {
            type: 'gradient'
        }
    };

    const adminRevenueSeries = [
        {
            name: 'Total Commission',
            data: graph?.map((g: any) => [new Date(g.date).getTime(), g.totalCommission]) || [],
        },
        {
            name: 'Earning With Commission',
            data: graph?.map((g: any) => [new Date(g.date).getTime(), g.totalEarningWithCommission]) || [],
        },
        {
            name: 'Earning Without Commission',
            data: graph?.map((g: any) => [new Date(g.date).getTime(), g.totalEarningWithoutCommission]) || [],
        },
    ];


    const [showPicker, setShowPicker] = useState(false);

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Wallet</h2>
                </div>
                <div className='form_wrap'>
                    <div className='wraper'>
                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex items-center justify-center">
                                    <i className="fa-solid fa-coins text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.totalEarningWithCommission?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Total Earning With Commission
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex items-center justify-center">
                                    <i className="fa-solid fa-money-bill text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.totalEarningWithoutCommission?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Total Earning Without Commission
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex items-center justify-center">
                                    <i className="fa-solid fa-wallet text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.totalCommission?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Total Commission
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className='wraper'>
                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex items-center justify-center">
                                    <i className="fa-solid fa-arrow-trend-up text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.todayEarning?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Today Earning
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex justify-center items-center">
                                    <i className="fa-solid fa-calendar text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.monthlyEarning?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Monthly Earning
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className={`cardbox w-[32%]! ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="flex items-center rounded-md gap-2">
                                <div className="bg-[#2B96D5] rounded-full h-12 w-12 flex items-center justify-center">
                                    <i className="fa-solid fa-calendar-day text-2xl text-white"></i>
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-xl font-semibold m-0!">
                                        ₹{walletSummary?.yearlyEarning?.toFixed(2) || '0.00'}
                                    </p>
                                    <p className="m-0! text-[12px] leading-[1.2]">
                                        Yearly Earning
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <div className="flex justify-end mb-3">
                        <button
                            className="common_btn2 !py-[2px] !px-[15px]"
                            onClick={() => { setShowPicker(!showPicker); setDateRangeModalOpen2(true) }}
                        >
                            Select Range
                        </button>
                    </div>
                    <CommonModal open={dateRangeModalOpen2} onClose={() => { setShowPicker(false); setDateRangeModalOpen2(false) }} title='Select Date' className='!w-auto'>
                        <DateRangePickerComp onApply={handleDateApply} showPicker={showPicker} setShowPicker={setShowPicker} />
                    </CommonModal>
                    <ApexChart Options={options} Series={adminRevenueSeries} Type={"area"} />
                </div>
            </AdminLayout>
        </>
    )
}
