'use client';

import React, { useEffect, useState } from 'react'
import ClientLayout from '@/components/clientComponents/Layout/page';
import ValidSellerGuard from '@/components/clientComponents/ValidSellerGuard';
import { get, post, put } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { Wallet, CheckCircle, CircleX, Clock, IndianRupee } from 'lucide-react';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import Pagination from '@/components/adminComponents/pagination';
import { formatSmartDateTime } from '@/lib/common';
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { payoutColors } from '@/lib/seed.enum';


export default function SellerWalletPage() {
    return (
        <ClientLayout>
            <ValidSellerGuard>
                <SellerWallet />
            </ValidSellerGuard>
        </ClientLayout>

    );
}
const tab = [
    { key: 'withdrawal_request', label: 'Withdrwal Requests' },
    { key: 'amount_earned', label: 'Amount Earned' },
];
const column1 = [
    { key: 'no', label: 'No' },
    { key: 'amount', label: 'Amount' },
    { key: 'requested_date', label: 'Requested Date' },
    { key: 'paid_date', label: 'Paid Date' },
    { key: 'status', label: 'Status' },
];
const column2 = [
    { key: 'no', label: 'No' },
    { key: 'order_id', label: 'Order Id' },
    { key: 'status', label: 'Status' },
    { key: 'amount', label: 'Amount earned' },
    { key: 'commission_charge', label: 'Commission Charges' },
    { key: 'cancellation_charge', label: 'Cancellation Charges' },
    { key: 'created_date', label: 'Created Date' },
];

const SellerWallet = () => {
    const [status, setStatus] = useState<any>(null);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [transactions, setTransactions] = useState<any>(null);
    const [requests, setRequests] = useState<any>(null);
    const [walletSummary, setWalletSummary] = useState<any>(null);
    const [openModal, setOpenModal] = useState(false);
    const [withdrawalAmountError, setWithdrawalAmountError] = useState<string>("");
    const [activeTab, setActiveTab] = useState(tab[0].key);
    const [amount, setAmount] = useState("");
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
    const { theme } = useThemeContext();

    const fetchSellerWallet = async () => {
        try {
            const res: any = await get('/wallet/seller');
            const Summary = res?.data?.data?.Summary;
            // const amount_earned = res?.data?.data?.transactions;
            if (Summary) {
                setWalletSummary(Summary);
                // setTransactions(amount_earned)
            }
        } catch (err) {
            _ERROR('Failed to fetch wallet.');
        }
    }
    const fetchwithdrawalRequests = async (page: number, rowsPerPage: number, status_id: number) => {
        try {
            const payload = {
                page,
                rowsPerPage,
                approval_status_id: status_id
            }
            const res: any = await put("/wallet/seller/withdraw-request", payload)

            const request = res?.data?.data?.Requests;
            if (request) {
                setRequests(request);
                setTotalData(res?.data?.data?.Total)
            }
        } catch (err) {
            _ERROR('Failed to fetch withdraw request.');
        }
    }

    const fetchwtransactions = async (page: number, rowsPerPage: number) => {
        try {
            const payload = {
                page,
                rowsPerPage,
            }
            const res: any = await put("/wallet/seller/transactions", payload)

            const transactions = res?.data?.data?.Transactions;
            console.log("transactions", transactions);

            if (transactions) {
                setTransactions(transactions);
                setTotalData(res?.data?.data?.Total)
            }
        } catch (err) {
            _ERROR('Failed to fetch withdraw request.');
        }
    }
    useEffect(() => {
        fetchwithdrawalRequests(currentPage, rowsPerPage, status)
        fetchwtransactions(currentPage, rowsPerPage)
    }, [currentPage, rowsPerPage])

    const handleModalOpen = () => {
        setOpenModal(true)
    }
    const handleClose = () => {
        setAmount("")
        setOpenModal(false);
    };

    const handleSubmit = async () => {
        try {
            const payload = {
                amount: Number(amount)
            }
            const res = await post("/wallet/withdraw-request", payload)
            _SUCCESS("Wallet amount withdrawal request sent to Admin.")
            fetchwithdrawalRequests(currentPage, rowsPerPage, status)
            fetchwtransactions(currentPage, rowsPerPage)
            setAmount("")
            setOpenModal(false);
        } catch (error: any) {
            _ERROR(error?.response?.data?.message || 'Failed to withdraw amount.');
        }
    };

    useEffect(() => {
        fetchSellerWallet()
    }, [])

    const renderTable = () => {
        let columns: any[] = [];
        let data: any[] = [];

        if (activeTab === 'withdrawal_request') {
            columns = column1;
            data = requests
        } else if (activeTab === 'amount_earned') {
            columns = column2;
            data = transactions
        }

        return (
            <div className="adminCard_table">
                <table className="table">
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th key={col.key}>{col.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data && data.length > 0 ? (
                            data.map((row, index) => (
                                <tr key={row.id || index}>
                                    {
                                        activeTab === 'withdrawal_request' ? (
                                            <>
                                                <td>{index + 1}</td>
                                                <td>{`₹${row.amount}`}</td>
                                                <td>{formatSmartDateTime(row.created_at)}</td>
                                                <td className="" > {row.paid_at ? formatSmartDateTime(row.paid_at) : "--"} </td>
                                                {/* <td>
                                                    {row?.approval_status?.title === "pending" && (
                                                        // <i className="fa-solid fa-clock !text-[20px] text-[var(--sk-warning-color)] cursor-default !px-[5.8px] !py-1 rounded-full"></i>
                                                        <CustomTooltip content="Pending"> <Clock className="w-8 h-8 fa-solid fa-clock !text-[20px] text-[var(--sk-warning-color)] cursor-default !px-[5.8px] !py-1 rounded-full" /> </CustomTooltip>
                                                    )}
                                                    {row?.approval_status?.title === "approved" && (
                                                        <CustomTooltip content="Paid"> <CheckCircle className="w-8 h-8 fa-solid fa-check !text-[20px] text-[var(--sk-success-color)] cursor-default !px-[5.8px] !py-1 rounded-full" /> </CustomTooltip>
                                                        // <i className="fa-solid fa-check !text-[20px] text-[var(--sk-success-color)] cursor-default !px-[5.8px] !py-1 rounded-full"></i>
                                                    )}
                                                    {row?.approval_status?.title === "rejected" && (
                                                        // <i className="fa-solid fa-xmark !text-[21px] text-[var(--sk-error-color)] cursor-default !px-[5.8px] !py-1 rounded-full"></i>
                                                        <CustomTooltip content="Unpaid"> <CircleX className="w-8 h-8 fa-solid fa-xmark !text-[21px] text-[var(--sk-error-color)] cursor-default !px-[5.8px] !py-1 rounded-full" /> </CustomTooltip>
                                                    )}
                                                </td> */}
                                                <td>
                                                    <div className='flex justify-center'>
                                                        <span
                                                            className={` focus:outline-none rounded-full !w-[50%] text-center capitalize !px-2 !py-1
                                                            ${payoutColors[row?.payout_status?.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}
                                                        >
                                                            {row?.payout_status?.title}
                                                        </span>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td>{index + 1}</td>
                                                <td>{row.order_id}</td>
                                                <td className='capitalize'>{row.orderStatus.title}</td>
                                                <td>{`₹${row.amountEarned}`}</td>
                                                <td>{`₹${row.commision_charges_amount}`}</td>
                                                <td>{`₹${row.cancellation_charges_amount}`}</td>
                                                <td>{formatSmartDateTime(row.created_at)}</td>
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
            </div >

        );
    };

    return (
        <>
            <div className='!p-2 !mt-4'>
                <div className='flex items-center justify-between !mb-3'>
                    <h2 className="heading "><Wallet />My Wallet</h2>
                    <button className="common_btn2" onClick={handleModalOpen}>
                        Withdraw
                    </button>
                </div>
                <CommonModal open={openModal} onClose={handleClose} title='Withdraw amount' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                    <div >
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <CommonInput
                                    label='₹ Amount'
                                    value={amount}
                                    onChange={(e: any) => {
                                        const input = e.target.value;
                                        if (input.length > 7) return;
                                        if (/^\d*\.?\d{0,2}$/.test(input)) {
                                            setAmount(input);
                                            setWithdrawalAmountError("");
                                        }
                                    }}
                                    name='amount'
                                    type='number'
                                    error={withdrawalAmountError.length > 0}
                                    errorMessage={withdrawalAmountError}
                                    requiredField
                                />
                            </div>
                        </div>

                        <div className='flex justify-end gap-4 !mt-5'>
                            <button onClick={handleClose} className='btn common_btn2_active'>
                                Close
                            </button>
                            <button onClick={handleSubmit} className='btn common_btn2 '>
                                Submit
                            </button>
                        </div>
                    </div>
                </CommonModal>


                <div className=' '>
                    <div className="flex justify-between items-center flex-wrap gap-2 flex-col md:flex-row">
                        <div className={`common_bg_color p-4! !w-full md:w-[49%]! rounded-lg ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="relative z-10">
                                <div className="flex items-center justify-between">
                                    <p className='cardhead'>Total Earning</p>
                                    <div className="w-12 h-12  bg-[#FF4500] rounded-full flex items-center justify-center backdrop-blur-sm">
                                        <IndianRupee className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <p>₹{walletSummary?.totalEarnings ?? 0}</p>
                                </div>
                                <div className=" backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
                                    <span >Withdrawn Amount: ₹{walletSummary?.withdrawnAmount ?? 0}</span>
                                </div>
                            </div>
                        </div>

                        <div className={`common_bg_color p-4! !w-full md:w-[49%]!  rounded-lg ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                            <div className="relative z-10">
                                <div className="flex items-center justify-between">
                                    <p className='cardhead'>Outstanding Amount</p>
                                    <div className="w-12 h-12 bg-[#2B96D5] rounded-full flex items-center justify-center backdrop-blur-sm">
                                        <Wallet className="w-6 h-6 text-white " />
                                    </div>
                                </div>
                                <div>
                                    <p>₹{walletSummary?.outstandingPayment ?? 0}</p>
                                </div>
                                <div className=" backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                <div className={`common_bg_color !p-4 !mt-3 md:!mt-6 !mb-6 rounded-lg ${theme === "dark" ? "!bg-[#A5A5A54D]" : ""}`}>
                    <div className="!mb-3">
                        <p className='cardhead'>Payment Details</p>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="flex items-center justify-between p-5! rounded-2xl bg-[#FFF] dark:bg-[rgba(39,_39,_39,_0.5)] shadow-sm hover:shadow-md transition">
                            <div className="flex items-center space-x-4 gap-2">
                                <div className="w-12 h-12 bg-orange-200 rounded-full flex items-center justify-center">
                                    <Clock className="w-6 h-6 text-[#FF4500]" />
                                </div>
                                <div className='flex flex-col'>
                                    <p className="text-xl font-semibold m-0!">Pending Order Amount</p>
                                    <p className="m-0! text-[12px] leading-[1.2]">Orders awaiting shipment</p>
                                </div>
                            </div>
                            <span className="text-lg font-bold text-[#FF4500]">
                                ₹{walletSummary?.confirmOrderAmount ?? 0}
                            </span>
                        </div>

                        <div className="flex items-center justify-between p-5! rounded-2xl bg-[#FFF] dark:bg-[rgba(39,_39,_39,_0.5)] shadow-sm hover:shadow-md transition">
                            <div className="flex items-center space-x-4 gap-2">
                                <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center">
                                    <CheckCircle className="w-6 h-6 text-[#2B96D5]" />
                                </div>
                                <div>
                                    <p className="text-xl font-semibold m-0!">Delivered Order Amount</p>
                                    <p className="m-0! text-[12px] leading-[1.2]">Successfully completed orders</p>
                                </div>
                            </div>
                            <span className="text-lg font-bold text-[#2B96D5]">
                                ₹{walletSummary?.deliveredOrderAmount ?? 0}
                            </span>
                        </div>
                    </div>

                </div>

                <div className="mt-6">
                    <div className="flex mb-1! border-b border-[#FF4500]">
                        {/* {tab.map((t) => (
                            <button
                                key={t.key}
                                className={`
                                        relative px-5! py-1! font-medium
                                        rounded-t-xl transition-colors
                                        border-x-2 border-t-2 cursor-pointer
                                        ${activeTab === t.key
                                        ? 'bg-[var(--sk-primary-color)] text-white border-[#FF4500]'
                                        : 'bg-transparent text-gray-500 border-[#FF4500] hover:text-gray-700'
                                    }`}
                                onClick={() => setActiveTab(t.key)}
                            >
                                {t.label}
                            </button>
                        ))} */}
                        <button onClick={() => setActiveTab("withdrawal_request")}
                            // className={`border !px-5 !py-2 bg-[var(--sk-primary-color)] text-white z-20 `}
                            className={`nice_btn ${activeTab === "withdrawal_request" ? "active" : ""}`}
                        >
                            Withdrawal Request
                        </button>
                        <button onClick={() => setActiveTab("amount_earned")}
                            // className='border !px-5 !py-2 bg-[var(--sk-secondary-color)] text-white absolute left-[160px]'
                            className={`nice_btn ${activeTab === "amount_earned" ? "active" : ""}`}
                        >
                            Amount Earned
                        </button>
                    </div>
                    {renderTable()}
                </div>

            </div>
        </>

    );
};