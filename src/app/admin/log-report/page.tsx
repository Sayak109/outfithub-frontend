'use client';

import { useEffect, useState } from 'react';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import { toastStyles } from '@/lib/toastStyles';
import { put } from '@/lib/api';
import toast from 'react-hot-toast';
import { formatSmartDateTime } from '@/lib/common';
import Pagination from '@/components/adminComponents/pagination';
import RoleGuard from '@/components/adminComponents/RoleGuard';


export default function LogReportboard() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin']}>
                < LogReportContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const columns = [
    { key: 'no', label: 'No' },
    { key: 'desc', label: 'Description' },
    { key: 'action', label: 'Action' },
    { key: 'time', label: 'Time' },
];
const LogReportContent = () => {
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [reports, setReports] = useState([]);

    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowsPerPage);
    const startIdx = (currentPage - 1) * rowsPerPage;

    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(totalData / rowsPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(totalData / rowsPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const fetchLogReportData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        }
        try {
            const reportData = await put("/admin/log-report", payload)
            setReports(reportData.data.data.Logs)
            setTotalData(reportData.data.data.Total)
        } catch (error: any) {
            toast.error(error.response.data.message, toastStyles.error)
        }
    }
    useEffect(() => {
        fetchLogReportData(currentPage, rowsPerPage, search)
    }, [search, rowsPerPage, currentPage])

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Log Report</h2>
                    <div className='searchbar_box'>
                        <input
                            className="border rounded px-3 py-2 w-64"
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
                <div className="">
                    <div className="adminCard_table" >
                        <table className='table'>
                            <thead>
                                <tr className='' >
                                    {columns.map((col, index) =>
                                        <th className='' key={index}>{col.label}</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {
                                    reports && reports?.length > 0 ? reports?.map((logs: any, index: number) => (
                                        <tr key={logs?.id} className='common_border_color border-b custom-table_body_tr !p-4' >
                                            <td>
                                                {index + 1}
                                            </td>
                                            <td>
                                                {logs?.description || "--"}
                                            </td>
                                            <td>
                                                {logs?.action || "--"}
                                            </td>
                                            < td > {formatSmartDateTime(logs?.created_at)} </td>
                                        </tr>
                                    )) :
                                        <tr>
                                            <td colSpan={8} className='!text-center'>No Data Found</td>
                                        </tr>
                                }
                            </tbody>
                        </table>
                    </div>

                    {/* < div className="table-pagination" >
                        <div className="rows-per-page" >
                            <label>Rows per page: </label>
                            < select value={rowsPerPage} onChange={(e) => setRowsPerPage(Number(e.target.value))}>
                                <option value={2}> 2 </option>
                                < option value={5} > 5 </option>
                                < option value={10} > 10 </option>
                                < option value={25} > 25 </option>
                                < option value={50} > 50 </option>
                            </select>
                        </div>
                        {
                            totalPages >= 1 &&
                            <div className="pagination-controls" >
                                <button
                                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                    disabled={currentPage === 1
                                    }
                                >
                                    <i className="fa-solid fa-chevron-left" > </i>
                                </button>

                                < span > {currentPage} / {`${totalPages}`}</span>

                                < button
                                    onClick={() => setCurrentPage((p) => (p < totalPages ? p + 1 : p))}
                                    disabled={currentPage === totalPages}
                                >
                                    <i className="fa-solid fa-chevron-right" > </i>
                                </button>
                            </div>
                        }
                    </div> */}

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
            </AdminLayout>
        </>
    )
}
