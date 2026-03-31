'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { post, put } from '@/lib/api';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { Trash2, X } from 'lucide-react';
import { formatSmartDateTime } from '@/lib/common';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import Loader from '@/components/adminComponents/Loader';
import Pagination from '@/components/adminComponents/pagination';

export default function KeywordsPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']} >
                <KeywordsPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const KeywordsPageContent = () => {
    const [keywords, setKeywords] = useState<any>(null);
    const [total, setTotal] = useState<any>(null);
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [openAddKeywordsModal, setAddKeywordsModal] = useState<boolean>(false)
    const [keyword, setKeyword] = useState<string>("");
    const [keywordList, setKeywordList] = useState<any>([]);
    const [keywordsError, setKeywordsError] = useState<string>("");
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
    const [keywordsToDelete, setKeywordsToDelete] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const getKeywordsData = async () => {
        const payload = {
            page: currentPage,
            rowsPerPage: rowsPerPage,
            search: search
        }
        setLoading(true);
        try {
            const res = await put('/blocked-keywords', payload);
            if (res?.data?.success) {
                setKeywords(res?.data?.data.Keywords);
                setTotal(res?.data?.data.Total);
            }
        } catch (error: any) {
            console.log(error.message)
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getKeywordsData();
    }, [rowsPerPage, currentPage, search])

    const totalPages = Math.ceil(parseInt(total) / rowsPerPage);

    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(total / rowsPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(total / rowsPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };


    const handleAddAttributeModalOpen = () => {
        setAddKeywordsModal(true)
    }

    const handleAddKeywords = () => {
        if (keyword === "") {
            setKeywordsError("* Keywords cannot be empty");
        }
        const parts = keyword
            .split(",")
            .map(part => part.trim())
            .filter(part => part !== "");

        const newValues = parts.filter(val => !keywordList.includes(val));

        if (newValues.length > 0) {
            setKeywordList((prev: any) => [...prev, ...newValues]);
        }
        setKeyword("");
    };

    const handleValueKeyPress = (e: any) => {
        if (e.key === "Enter" && keyword.trim() !== "") {
            e.preventDefault();
            handleAddKeywords();
        }
    };

    const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value;
        setKeywordsError("");
        const parts = input.split(",").map(p => p.trim());
        const newValues = parts.slice(0, -1).filter(v => v && !keywordList.includes(v));

        if (newValues.length > 0) {
            setKeywordList((prev: any) => [...prev, ...newValues]);
        }
        const lastValue = parts[parts.length - 1];
        setKeyword(lastValue);
    };


    const removeAttribute = (value: any) => {
        setKeywordList((prev: any) => prev.filter((val: any) => val !== value));
    };

    const handleSubmit = async () => {
        let updatedKeywords = [...keywordList];
        if (keyword !== "") {
            if (keyword !== "") {
                const parts = keyword
                    .split(",")
                    .map(part => part.trim())
                    .filter(part => part !== "");

                const newValues = parts.filter(val => !keywordList.includes(val));
                if (newValues.length > 0) {
                    updatedKeywords = [...updatedKeywords, ...newValues];
                    setKeywordList(updatedKeywords);
                }
                setKeyword("");
            }

        }
        if (updatedKeywords.length === 0) {
            setKeywordsError("* Minimum one keyword is required.");
            setAddKeywordsModal(true);
            return;
        }

        const payload: any = {
            keywords: updatedKeywords
        };

        try {
            const res = await post('/blocked-keywords', payload);
            if (res?.data?.success) {
                _SUCCESS(res?.data?.message || "Keywords added successfully.");
                getKeywordsData();
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
                console.log(error, 'Error fetching trial requests');
            } else {
                _ERROR(error?.response?.data?.message);
            }
        }
        setAddKeywordsModal(false);
        setKeyword("");
        setKeywordsError("");
        setKeywordList([]);
    };

    const handleClose = () => {
        setAddKeywordsModal(false);
        setKeyword("");
        setKeywordsError("");
        setKeywordList([]);
    };

    const openDeleteModalHandler = (keywords: any) => {
        setOpenDeleteModal(true);
        setKeywordsToDelete(keywords)
        setKeywordList([]);
    }

    const deleteKeyword = async () => {
        try {
            let ids: number[] = [];
            if (Array.isArray(keywordsToDelete)) {
                ids = keywordsToDelete.map((item: any) => Number(item.id));
            } else if (keywordsToDelete?.id) {
                ids = [Number(keywordsToDelete.id)];
            }
            const payload = { ids };

            const res = await post(`/blocked-keywords/delete`, payload);
            if (res?.data?.success) {
                _SUCCESS(res?.data?.message || "Keyword deleted successfully.");
                getKeywordsData();
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
                console.log(error, 'Error fetching trial requests');
            } else {
                _ERROR(error?.response?.data?.message);
            }
        }
        setOpenDeleteModal(false);
    }

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>Blocked Keywords</h2>
                    <div className="wraper">
                        <button
                            className="common_btn2"
                            onClick={handleAddAttributeModalOpen}
                        >
                            <i className="fa-solid fa-plus"></i>
                            Add Keywords
                        </button>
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
                <div className="" >
                    {
                        keywords ?
                            <>
                                <div className="adminCard_table" >
                                    <table className='table' >
                                        <thead>
                                            <tr className='' >
                                                <th>No </th>
                                                < th > Keyword </th>
                                                < th > Created Date </th>
                                                < th > Action </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {
                                                keywords && keywords?.length > 0 ? keywords?.map((row: any, index: number) => (
                                                    <tr key={row?.id} className='common_border_color border-b custom-table_body_tr !p-4' >
                                                        <td>
                                                            {row?.id}
                                                        </td>
                                                        <td>
                                                            {row?.keyword}
                                                        </td>
                                                        < td > {formatSmartDateTime(row?.created_at)} </td>
                                                        < td >
                                                            <div className='flex items-center justify-center gap-2 ' >
                                                                <>
                                                                    <CustomTooltip content="Delete" >
                                                                        <i
                                                                            className={`cursor-pointer  fa-solid fa-trash-can`}
                                                                            onClick={() => {
                                                                                openDeleteModalHandler(row)
                                                                            }}
                                                                        ></i>
                                                                    </CustomTooltip>
                                                                </>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )) :
                                                    <tr>
                                                        <td colSpan={8} className='!text-center' > No Data Found </td>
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
                                    totalData={total}
                                    rowPerPage={rowsPerPage}
                                    handlePage={handlePage}
                                    handlePrev={handlePrev}
                                    handleNext={handleNext}
                                    handleFirst={handleFirst}
                                    handleLast={handleLast}
                                    handleRowPerPage={handleRowPerPage}
                                // total={totalData}
                                />
                            </> : <span className='flex items-center justify-center w-full py-4 text-xl'>No data found</span>
                    }

                    <CommonModal open={openAddKeywordsModal} onClose={handleClose} title='Add Keyword' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                        <div>
                            <div className="grid    py-4" >
                                {<div className="grid gap-2 !mt-4" >
                                    <div className="grid inputrelativeox" >
                                        <CommonInput
                                            label='Keywords'
                                            value={keyword}
                                            onChange={handleValueChange}
                                            onKeyDown={handleValueKeyPress}
                                            name="keywords"
                                            type="text"
                                            error={keywordsError?.length > 0}
                                            errorMessage={keywordsError}
                                            requiredField
                                        />
                                        <span className="text-[11px] italic" > Separate values with commas </span>
                                        <button className=" common_btn2_active" onClick={handleAddKeywords} >
                                            <span>Add </span>
                                        </button>
                                    </div>
                                </div>}

                                {
                                    keywordList.length > 0 && (
                                        <div className="flex flex-wrap w-full    mt-2" >
                                            {
                                                keywordList.map((val: any, idx: any) => (
                                                    <div key={idx} className="flex items-center relative  !px-4 rounded-md py-1 text-sm common_border " >
                                                        <span className="mr-2" > {val} </span>
                                                        < X
                                                            className="w-3 h-3 cursor-pointer  hover:text-pink-500 absolute top-[-8] right-[-8] rounded-full common_border common_btn_bg "
                                                            onClick={() => removeAttribute(val)}
                                                        />
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    )}
                            </div>

                            < div className='flex justify-end    !mt-5' >
                                <Button onClick={handleClose} className='btn common_btn2_active' >
                                    Close
                                </Button>
                                < Button onClick={handleSubmit} className='btn common_btn2 ' >
                                    Submit
                                </Button>
                            </div>
                        </div>
                    </CommonModal>
                    < CommonModal
                        open={openDeleteModal}
                        onClose={() => setOpenDeleteModal(false)}
                        title="Delete Keyword"
                        className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
                    >
                        <div>
                            <p>
                                {"Do you want to delete this record? This change cannot be undone."}
                            </p>
                            < div className='flex justify-end gap-2   !mt-5' >
                                <button className="common_btn2_active" onClick={() => setOpenDeleteModal(false)}> Cancel </button>
                                < button className="common_btn2" onClick={deleteKeyword} > Delete </button>
                            </div>
                        </div>
                    </CommonModal>
                </div>
            </AdminLayout>
        </>
    )
}
