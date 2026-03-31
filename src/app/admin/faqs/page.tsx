'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { buildBlockedKeywordMessage, formatSmartDateTime } from '@/lib/common';
import { StatusColors, statusList } from '@/lib/seed.enum';
import Pagination from '@/components/adminComponents/pagination';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { del, patch, post, put } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
import Link from 'next/link';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';

export default function FAQModulePage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']}>
                <FAQModulePageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const columns = [
    { key: 'no', label: 'No' },
    { key: 'category', label: 'Category' },
    { key: 'desc', label: 'Description' },
    { key: 'rank', label: 'Rank' },
    { key: 'status', label: 'Status' },
    { key: 'created_date', label: 'Created Date' },
    { key: 'action', label: 'Action' },
];

interface AddFAQModuleModalProps {
    open: boolean;
    onClose: () => void;
    faqModule: any;
}

const FAQModulePageContent = () => {
    const [search, setSearch] = useState('');
    const [rowPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [faqModules, setFaqModules] = useState([]);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [moduleToDelete, setModuleToDelete] = useState<any>(null);
    const [openModal, setOpenModal] = useState(false);
    const [selectedModule, setSelectedModule] = useState(null);
    const [lastRank, setLastRank] = useState(1);

    const { allBlockKeywords } = useBlockedKeywords();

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

    const fetchModuleData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        }
        try {
            const reportData = await put("/faq/module", payload)
            const faqModules = reportData.data.data.FaqModules;
            setFaqModules(faqModules);
            if (faqModules.length > 0) {
                const last = faqModules[faqModules.length - 1];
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
        fetchModuleData(currentPage, rowPerPage, search)
    }, [search, rowPerPage, currentPage])

    const handleStatusChange = async (
        id: number,
        statusId: string
    ) => {
        try {
            const payload = {
                status_id: +statusId
            }
            const update = await patch(`/faq/module/${id}`, payload);
            fetchModuleData(currentPage, rowPerPage, search);
            _SUCCESS(`Status updated successfully.`,);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status",);
        }
    };

    const handleDeleteClick = (module: any) => {
        setModuleToDelete(module);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!moduleToDelete) return;
        try {
            const delcoupon = await del(`/faq/module/${moduleToDelete.id}`);
            if (delcoupon) {
                _SUCCESS('FAQ category deleted successfully.');
                setDeleteModalOpen(false);
                setModuleToDelete(null);
                fetchModuleData(currentPage, rowPerPage, search);
            }
        } catch (err: any) {
            _ERROR('Failed to delete FAQ category.');
        }
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setModuleToDelete(null);
    };
    type FormFields = {
        category: string;
        desc: string;
        rank: string;
    };
    function AddCouponModal({ open, onClose, faqModule }: AddFAQModuleModalProps) {
        const [errors, setErrors] = useState<Record<string, string>>({});
        const [form, setForm] = useState<FormFields>({
            category: '',
            desc: '',
            rank: '',
        });
        const handleChange = (
            e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
        ) => {
            setErrors(prev => ({ ...prev, [name]: '' }));
            const { name, value } = e.target;
            const trimmedInput = value.trim().toLowerCase();
            const matchedKeywords = allBlockKeywords?.filter((keyword: any) =>
                trimmedInput.includes(keyword.toLowerCase())
            ) || [];

            if (matchedKeywords.length > 0) {
                const errorMsg = buildBlockedKeywordMessage(matchedKeywords);
                setErrors(prev => ({ ...prev, [name]: errorMsg }));
            } else {
                if (errors[name as keyof typeof errors]) {
                    setErrors(prev => ({ ...prev, [name]: '' }));
                }
            }
            setForm(f => ({ ...f, [name]: value }));
        };

        useEffect(() => {
            if (faqModule) {
                setForm({
                    category: faqModule.name || '',
                    desc: faqModule.desc || '',
                    rank: faqModule.rank || '',
                });
            } else {
                setForm({
                    category: '',
                    desc: '',
                    rank: '',
                });
            }
        }, [faqModule, open]);

        const newErrors: Record<string, string> = {};
        const handleSubmit = async () => {
            if (Object.values(errors).some(err => err)) {
                return;
            }
            if (!form.category?.trim()) newErrors.category = "FAQ category is required.";
            if (Number(form.rank) > lastRank) newErrors.rank = `Cannot set rank more than ${lastRank}`;
            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }

            try {
                let payload: any = {
                    name: form.category,
                    desc: form.desc,
                };
                let res;
                if (faqModule?.id) {
                    payload = {
                        ...payload,
                        rank: Number(form.rank)
                    }
                    res = await patch(`/faq/module/${faqModule.id}`, payload);
                } else {
                    res = await post('/faq/module', payload);
                }
                if (res.data.success) {
                    _SUCCESS(res.data.message);
                    onClose();
                    fetchModuleData(currentPage, rowPerPage, search);
                }
            } catch (err: any) {
                _ERROR(err.response?.data?.message || "Something went wrong");
            }

        };

        return (
            <CommonModal open={openModal} onClose={onClose} title={selectedModule ? `${'Update FAQ category'}` : `${'Add New FAQ category'}`} className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div className="form_wrap" >
                    <CommonInput
                        label='Category'
                        value={form.category}
                        onChange={handleChange}
                        name="category"
                        type="text"
                        error={errors.category?.length > 0}
                        errorMessage={errors.category}
                        requiredField
                    />
                </div>
                <div className="form_wrap" >
                    <div className="space-y-4">
                        <div>
                            <CommonTextarea
                                value={form.desc}
                                onChange={handleChange}
                                name="desc"
                                label='Description'
                                error={errors.desc?.length > 0}
                                errorMessage={errors.desc}
                                requiredField
                            />
                        </div>
                    </div>
                </div>

                {
                    selectedModule &&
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
                    <h2 className='heading'>FAQ category</h2>
                    <div className="wraper">
                        <button
                            className="common_btn2"
                            onClick={() => { setSelectedModule(null); setOpenModal(true); }
                            }
                        >
                            <i className="fa-solid fa-plus"></i>
                            Add FAQ category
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
                        faqModule={selectedModule}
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
                                    faqModules && faqModules.length > 0 ? faqModules.map((module: any, index) => (
                                        <tr
                                            key={module.id || index}
                                            className=""
                                        >
                                            <td className="" > {index + 1} </td>
                                            <td>
                                                <Link href={`/admin/faqs/${module?.id}`} className="flex gap-2 items-center justify-center">
                                                    <div className="flex gap-2 items-center justify-left">
                                                        <span>{module?.name}</span>
                                                        <i className="fa-solid fa-arrow-up-right-from-square common_link_color text-[12px]"></i>
                                                    </div>
                                                </Link>
                                            </td>
                                            < td className="" > {module.desc} </td>
                                            < td className="" > {module.rank} </td>
                                            < td className="" >
                                                <select
                                                    value={module?.status.id || ""}
                                                    onChange={e => handleStatusChange(module.id, e.target.value)}
                                                    className={`focus:outline-none rounded-full !w-[60%] ${StatusColors[module?.status.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`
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
                                            < td className="" > {formatSmartDateTime(module.created_at)} </td>
                                            < td className="" >
                                                <div className='flex flex-row justify-center gap-2' >
                                                    <CustomTooltip content="Edit" >
                                                        <i
                                                            className='cursor-pointer fa-solid fa-pen-to-square'
                                                            onClick={() => {
                                                                setSelectedModule(module);
                                                                setOpenModal(true);
                                                            }}
                                                        ></i>
                                                    </CustomTooltip>
                                                    < CustomTooltip content="Delete" >
                                                        <i
                                                            className='cursor-pointer fa-solid fa-trash-can'
                                                            onClick={() => {
                                                                handleDeleteClick(module);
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
