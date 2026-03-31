'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useEffect, useState } from 'react';
import { del, patch, post, put } from '@/lib/api';
import { discountList, StatusColors, statusList } from '@/lib/seed.enum';
import { buildBlockedKeywordMessage, formatDate, getTodayDate } from '@/lib/common';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import Pagination from '@/components/adminComponents/pagination';
import { Pencil, Trash2 } from 'lucide-react';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
export default function CouponPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']} >
                <CouponPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const columns = [
    { key: 'no', label: 'No' },
    { key: 'code', label: 'Coupon Code' },
    { key: 'desc', label: 'Description' },
    { key: 'discount', label: 'Discount' },
    { key: 'min_order_amount', label: 'Minimum Order Amount' },
    { key: 'status', label: 'Status' },
    { key: 'created_date', label: 'Created Date' },
    { key: 'expiry_date', label: 'Expiry Date' },
    { key: 'action', label: 'Action' },
];
interface AddCouponModalProps {
    open: boolean;
    onClose: () => void;
    coupon: any;
}

const CouponPageContent = () => {
    const [search, setSearch] = useState('');
    const [rowPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [coupons, setCoupons] = useState([]);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [couponToDelete, setCouponToDelete] = useState<any>(null);
    const [openModal, setOpenModal] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState(null);
    const { allBlockKeywords } = useBlockedKeywords();
    const filteredUsers = coupons;
    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowPerPage);
    const startIdx = (currentPage - 1) * rowPerPage;
    const endIdx = startIdx + rowPerPage;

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

    const fetchCouponData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        }
        try {
            const reportData = await put("/coupon", payload)
            setCoupons(reportData.data.data.Coupons)
            setTotalData(reportData.data.data.Total)
        } catch (error: any) {
            _ERROR(error.response.data.message)
        }
    }
    useEffect(() => {
        fetchCouponData(currentPage, rowPerPage, search)
    }, [search, rowPerPage, currentPage])

    const handleStatusChange = async (
        id: number,
        statusId: string
    ) => {
        try {
            const paylaod = {
                status_id: +statusId
            }
            const update = await patch(`/coupon/${id}`, paylaod);
            fetchCouponData(currentPage, rowPerPage, search);
            _SUCCESS(`Status updated successfully.`,);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status",);
        }
    };

    const handleDeleteClick = (coupon: any) => {
        setCouponToDelete(coupon);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!couponToDelete) return;
        try {
            const delcoupon = await del(`/coupon/${couponToDelete.id}`);
            if (delcoupon) {
                _SUCCESS('Coupon deleted successfully.');
                setDeleteModalOpen(false);
                setCouponToDelete(null);
                fetchCouponData(currentPage, rowPerPage, search);
            }
        } catch (err: any) {
            _ERROR('Failed to delete promo code.');
        }
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setCouponToDelete(null);
    };
    type FormFields = {
        code: string;
        desc: string;
        type: string;
        amount: string;
        min_order_value: string;
        expire_at: string;
    };
    function AddCouponModal({ open, onClose, coupon }: AddCouponModalProps) {
        const [errors, setErrors] = useState<Record<string, string>>({});
        const [form, setForm] = useState<FormFields>({
            code: '', desc: '', type: '', amount: '', min_order_value: '', expire_at: '',
        });
        // if (!open) return null;
        // const handleChange = (e: any) => {
        //     const { name, value } = e.target;
        //     setForm((f: any) => ({ ...f, [name]: value }));
        //     setErrors((prev: any) => ({ ...prev, [name]: '' }));
        // };

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
            if (coupon) {
                setForm({
                    code: coupon.code || '',
                    desc: coupon.desc || '',
                    type: coupon.type || '',
                    amount: coupon.amount?.toString() || '',
                    min_order_value: coupon.min_order_value?.toString() || '',
                    expire_at: coupon.expire_at ? new Date(coupon.expire_at).toISOString().split('T')[0] : '',
                });
            } else {
                setForm({
                    code: '',
                    desc: '',
                    type: '',
                    amount: '',
                    min_order_value: '',
                    expire_at: '',
                });
            }
        }, [coupon, open]);
        const newErrors: Record<string, string> = {};
        const handleSubmit = async () => {
            if (!form.code?.trim()) newErrors.code = "Promo code is required.";
            if (!form.type) newErrors.type = "Discount type is required.";
            if (!form.amount) newErrors.amount = "Discount amount is required.";
            if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return;
            }

            try {
                const couponPayload: any = {
                    desc: form.desc,
                    type: form.type,
                    amount: +form.amount,
                    min_order_value: +form.min_order_value,
                    expire_at: form.expire_at ? new Date(form.expire_at) : new Date("9999-12-31"),
                };

                if (!coupon?.id || form.code !== coupon.code) {
                    couponPayload.code = form.code;
                }

                let res;
                if (coupon?.id) {
                    res = await patch(`/coupon/${coupon.id}`, couponPayload);
                } else {
                    res = await post('/coupon', couponPayload);
                }

                if (res.data.success) {
                    _SUCCESS(res.data.message);
                    onClose();
                    fetchCouponData(currentPage, rowPerPage, search);
                }
            } catch (err: any) {
                _ERROR(err.response?.data?.message || "Something went wrong");
            }
        };

        return (
            <CommonModal open={openModal} onClose={onClose} title={selectedCoupon ? `${'Update Promo Code'}` : `${'Add New Promo Code'}`} className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div className="form_wrap" >
                    <CommonInput
                        label='Promo Code'
                        value={form.code}
                        onChange={handleChange}
                        name="code"
                        type="text"
                        error={errors.code?.length > 0}
                        errorMessage={errors.code}
                        requiredField
                    />
                </div>
                <div className="form_wrap" >
                    <CommonInput
                        label='Description'
                        value={form.desc}
                        onChange={handleChange}
                        name="desc"
                        type="text"
                    />
                </div>
                <div className="form_wrap !ml-3" >
                    <label className="block font-medium mb-1" > Discount Type <span className='text-[var(--sk-primary-color)]'>{`*`}</span> </label>
                    <div className="flex items-center gap-6" >
                        {
                            discountList.map((r: any) => (
                                <label key={r.value} className="flex items-center gap-2 cursor-pointer" >
                                    <input
                                        type="radio"
                                        name="type"
                                        value={r.title}
                                        checked={form.type === r.title}
                                        onChange={handleChange}
                                        className="accent-blue-700"
                                        required
                                    />
                                    <span>{r.value} </span>
                                </label>
                            ))
                        }
                    </div>
                    {
                        errors.type && (
                            <p className="text-red-600 text-xs mt-1" > {errors.type} </p>
                        )}
                </div>

                < div className="form_wrap" >
                    <CommonInput
                        label='Discount amount'
                        value={form.amount}
                        onChange={handleChange}
                        name="amount"
                        type="number"
                        error={errors.amount?.length > 0}
                        errorMessage={errors.amount}
                        requiredField
                    />
                </div>
                < div className="form_wrap" >
                    <CommonInput
                        label='Minimum Order Value'
                        value={form.min_order_value}
                        onChange={handleChange}
                        name="min_order_value"
                        type="number"
                    />
                </div>
                < div className="form_wrap" >
                    <CommonInput
                        label='Expire on'
                        value={form.expire_at}
                        onChange={handleChange}
                        name="expire_at"
                        type="date"
                        min={getTodayDate()}
                    />
                </div>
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
                    <h2 className='heading'>Promo Code</h2>
                    <div className="wraper">
                        <button
                            className="common_btn2"
                            onClick={() => { setSelectedCoupon(null); setOpenModal(true); }
                            }
                        >
                            <i className="fa-solid fa-plus"></i>
                            Add Promo Code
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
                        coupon={selectedCoupon}
                    />
                    <CommonModal
                        open={deleteModalOpen}
                        onClose={handleDeleteCancel}
                        title="Delete Promo Code"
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
                                    coupons && coupons.length > 0 ? coupons.map((coupon: any, index) => (
                                        <tr
                                            key={coupon.id || index}
                                            className=""
                                        >
                                            <td className="" > {index + 1} </td>
                                            < td className="" > {coupon.code} </td>
                                            < td className="" > {coupon.desc || "--"} </td>
                                            < td className="" >
                                                {
                                                    coupon.type === "fixed"
                                                        ? `₹${coupon.amount}`
                                                        : coupon.type === "percentage"
                                                            ? `${coupon.amount}%`
                                                            : coupon.amount
                                                }
                                            </td>
                                            < td className="" > {`₹${coupon.min_order_value}` || "--"} </td>
                                            < td className="" >
                                                <select
                                                    value={coupon?.status.id || ""}
                                                    onChange={e => handleStatusChange(coupon.id, e.target.value)}
                                                    className={`focus:outline-none rounded-full !w-[60%] ${StatusColors[coupon?.status.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`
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
                                            < td className="" > {formatDate(coupon.created_at)} </td>
                                            < td className="" > {formatDate(coupon.expire_at) || "--"}</td>
                                            < td className="" >
                                                <div className='flex flex-row justify-center gap-2' >
                                                    <CustomTooltip content="Edit" >
                                                        <i
                                                            className='cursor-pointer fa-solid fa-pen-to-square'
                                                            onClick={() => {
                                                                setSelectedCoupon(coupon);
                                                                setOpenModal(true);
                                                            }}
                                                        ></i>
                                                    </CustomTooltip>
                                                    < CustomTooltip content="Delete" >
                                                        <i
                                                            className='cursor-pointer fa-solid fa-trash-can'
                                                            onClick={() => {
                                                                handleDeleteClick(coupon);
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
