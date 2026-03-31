'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useEffect, useState } from 'react';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { del, patch, post, put } from '@/lib/api';
import { buildBlockedKeywordMessage, formatSmartDateTime } from '@/lib/common';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { StatusColors, statusList } from '@/lib/seed.enum';
import Pagination from '@/components/adminComponents/pagination';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
import { useParams } from 'next/navigation';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';

export default function FAQPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <FAQPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

interface AddFAQModuleModalProps {
    open: boolean;
    onClose: () => void;
    faq: any;
}
const columns = [
    { key: 'no', label: 'No' },
    { key: 'questions', label: 'Questions' },
    { key: 'answer', label: 'Answer' },
    { key: 'rank', label: 'Rank' },
    { key: 'status', label: 'Status' },
    { key: 'created_date', label: 'Created Date' },
    { key: 'action', label: 'Action' },
];


const FAQPageContent = () => {
    const params = useParams();
    const { id } = params;
    const [search, setSearch] = useState('');
    const [rowPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [faqs, setFaqs] = useState([]);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [faqToDelete, setFaqToDelete] = useState<any>(null);
    const [openModal, setOpenModal] = useState(false);
    const [selectedFaq, setSelectedFaq] = useState(null);
    const [lastRank, setLastRank] = useState(1);
    const { allBlockKeywords } = useBlockedKeywords();
    const [faqCategory, setFaqCategory] = useState<string>("");

    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(totalData / rowPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(totalData / rowPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const fetchFAQData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        }
        try {
            const reportData = await put(`/faq/${id}`, payload)
            const faqs = reportData.data.data.FAQ;
            setFaqs(faqs);
            setFaqCategory(reportData.data.data.Module.name);
            if (faqs.length > 0) {
                const last = faqs[faqs.length - 1];
                setLastRank(Number(last.rank));
            } else {
                setLastRank(1);
            }
            setTotalData(reportData.data.data.Total)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    useEffect(() => {
        fetchFAQData(currentPage, rowPerPage, search)
    }, [search, rowPerPage, currentPage])

    const handleStatusChange = async (
        id: number,
        statusId: string
    ) => {
        try {
            const payload = {
                status_id: +statusId
            }
            const update = await patch(`/faq/${id}`, payload);
            fetchFAQData(currentPage, rowPerPage, search);
            _SUCCESS(`Status updated successfully.`,);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status",);
        }
    };

    const handleDeleteClick = (module: any) => {
        setFaqToDelete(module);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!faqToDelete) return;
        try {
            const delcoupon = await del(`/faq/${faqToDelete.id}`);
            if (delcoupon) {
                _SUCCESS('FAQ deleted successfully.');
                setDeleteModalOpen(false);
                setFaqToDelete(null);
                fetchFAQData(currentPage, rowPerPage, search);
            }
        } catch (err: any) {
            _ERROR('Failed to delete FAQ.');
        }
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setFaqToDelete(null);
    };
    type FormFields = {
        question: string;
        answer: string;
        rank: string;
    };
    function AddCouponModal({ open, onClose, faq }: AddFAQModuleModalProps) {
        const [errors, setErrors] = useState<Record<string, string>>({});
        const [form, setForm] = useState<FormFields>({
            question: '',
            answer: '',
            rank: '',
        });

        const handleChange = (
            e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
        ) => {
            const { name, value } = e.target;
            setErrors(prev => ({ ...prev, [name]: '' }));
            const trimmedInput = value.trim().toLowerCase();
            const matchedKeywords = allBlockKeywords?.filter((keyword: any) =>
                trimmedInput.includes(keyword.toLowerCase())
            ) || [];

            if (matchedKeywords.length > 0) {
                const errorMsg = buildBlockedKeywordMessage(matchedKeywords);
                setErrors(prev => ({ ...prev, [name]: errorMsg }));
            } else if (errors[name as keyof typeof errors]) {
                setErrors(prev => ({ ...prev, [name]: '' }));
            }

            // update form state
            setForm(f => ({ ...f, [name]: value }));
        };


        useEffect(() => {
            if (faq) {
                setForm({
                    question: faq.question || '',
                    answer: faq.answer || '',
                    rank: faq.rank || '',
                });
            } else {
                setForm({
                    question: '',
                    answer: '',
                    rank: '',
                });
            }
        }, [faq, open]);

        const newErrors: Record<string, string> = {};
        const handleSubmit = async () => {
            if (Object.values(errors).some(err => err)) {
                return;
            }
            if (!form.question?.trim()) newErrors.question = "Question is required.";
            if (!form.answer?.trim()) newErrors.answer = "Answer is required.";
            if (Number(form.rank) > lastRank) newErrors.rank = `Cannot set rank more than ${lastRank}`;
            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }

            try {
                let payload: any = {
                    module_id: Number(id),
                    question: form.question,
                    answer: form.answer,
                };
                let res;
                if (faq?.id) {
                    payload = {
                        ...payload,
                        rank: Number(form.rank)
                    }
                    res = await patch(`/faq/${faq.id}`, payload);
                } else {
                    res = await post('/faq', payload);
                }
                if (res.data.success) {
                    _SUCCESS(res.data.message);
                    onClose();
                    fetchFAQData(currentPage, rowPerPage, search);
                }
            } catch (err: any) {
                _ERROR(err.response?.data?.message || "Something went wrong");
            }

        };

        return (
            <CommonModal open={openModal} onClose={onClose} title={selectedFaq ? `${'Update FAQ'}` : `${'Add New FAQ'}`} className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div className="form_wrap" >
                    <CommonInput
                        label='Question'
                        value={form.question}
                        onChange={handleChange}
                        name="question"
                        type="text"
                        error={errors.question?.length > 0}
                        errorMessage={errors.question}
                        requiredField
                    />
                </div>
                <div className="form_wrap" >
                    <div className="space-y-4">
                        <div>
                            <CommonTextarea
                                value={form.answer}
                                onChange={handleChange}
                                name="answer"
                                label='Answer'
                                error={errors.answer?.length > 0}
                                errorMessage={errors.answer}
                                requiredField
                            />
                        </div>
                    </div>
                    {/* <CommonInput
                        label='Answer'
                        value={form.answer}
                        onChange={handleChange}
                        name="answer"
                        type="text"
                        error={errors.answer?.length > 0}
                        errorMessage={errors.answer}
                        requiredField
                    /> */}
                </div>
                {
                    selectedFaq &&
                    <div className="form_wrap" >
                        <CommonInput
                            label='Rank'
                            value={form.rank}
                            onChange={handleChange}
                            name="rank"
                            type="number"
                            error={errors.rank?.length > 0}
                            errorMessage={errors.rank}
                            requiredField
                        />
                    </div>
                }

                < div className='flex justify-end gap-4 !mt-5' >
                    <button
                        type='submit'
                        className='common_btn2'
                        onClick={handleSubmit}
                    >
                        Submit
                    </button>
                </div>
            </CommonModal>
        );
    }

    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>FAQs: {faqCategory}</h2>
                    <div className="wraper">
                        <button
                            className="common_btn2"
                            onClick={() => { setSelectedFaq(null); setOpenModal(true); }
                            }
                        >
                            <i className="fa-solid fa-plus"></i>
                            Add FAQ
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
                    < AddCouponModal
                        open={openModal}
                        onClose={() => setOpenModal(false)}
                        faq={selectedFaq}
                    />
                    <CommonModal
                        open={deleteModalOpen}
                        onClose={handleDeleteCancel}
                        title="Delete FAQ Category"
                        className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
                    >
                        <div>
                            <p>
                                {'Do you want to delete this record?'}
                            </p>
                            < div className='flex justify-end gap-4 !mt-5' >
                                <button className="common_btn2_active" onClick={handleDeleteCancel} > Cancel </button>
                                < button className="common_btn2" onClick={handleDeleteConfirm} > Delete </button>
                            </div>
                        </div>
                    </CommonModal>
                    <div className="adminCard_table" >
                        <table className="table" >
                            <thead className="" >
                                <tr>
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
                                    faqs && faqs.length > 0 ? faqs.map((faq: any, index) => (
                                        <tr
                                            key={faq.id || index}
                                            className=""
                                        >
                                            <td className="" > {index + 1} </td>
                                            < td className="" > {faq.question} </td>
                                            < td className="" > {faq.answer} </td>
                                            < td className="" > {faq.rank} </td>
                                            < td className="" >
                                                <select
                                                    value={faq?.status.id || ""}
                                                    onChange={e => handleStatusChange(faq.id, e.target.value)}
                                                    className={`focus:outline-none rounded-full !w-[60%] ${StatusColors[faq?.status.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`
                                                    }
                                                >
                                                    <option value="" disabled className='text-black'> Select Status </option>
                                                    {
                                                        statusList.map((status: any) => (
                                                            <option key={status.id} value={status.id} >
                                                                {status.title.charAt(0).toUpperCase() + status.title.slice(1)}
                                                            </option>
                                                        ))
                                                    }
                                                </select>
                                            </td>
                                            < td className="" > {formatSmartDateTime(faq.created_at)} </td>
                                            < td className="" >
                                                <div className='flex flex-row justify-center gap-2' >
                                                    <CustomTooltip content="Edit" >
                                                        <i
                                                            className='cursor-pointer fa-solid fa-pen-to-square'
                                                            onClick={() => {
                                                                setSelectedFaq(faq);
                                                                setOpenModal(true);
                                                            }}
                                                        ></i>
                                                    </CustomTooltip>
                                                    < CustomTooltip content="Delete" >
                                                        <i
                                                            className='cursor-pointer fa-solid fa-trash-can'
                                                            onClick={() => {
                                                                handleDeleteClick(faq);
                                                            }}
                                                        ></i>
                                                    </CustomTooltip>
                                                </div>
                                            </td>
                                        </tr>
                                    )) :
                                        <tr>
                                            <td colSpan={8} className='!text-center'>No Data Found</td>
                                        </tr>
                                }
                            </tbody>
                        </table>
                    </div>
                    <div>
                        <Pagination
                            currentPage={currentPage}
                            totalData={totalData}
                            rowPerPage={rowPerPage}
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
