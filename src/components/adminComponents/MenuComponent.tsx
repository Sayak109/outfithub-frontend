"use client";

import { del, get, patch, post, put } from "@/lib/api";
import { _ERROR, _SUCCESS } from "@/lib/toastStyles";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CustomTooltip from "../CommonComponent/CommonTooltip/CommonTooltip";
import CommonModal from "../CommonComponent/CommonModal/CommonModal";
import CommonInput from "../CommonComponent/CommonInput/CommonInput";
import Pagination from "./pagination";
import { buildBlockedKeywordMessage } from "@/lib/common";
import { useBlockedKeywords } from "@/hooks/useBlockedKeywords";

const MenuContent = ({ menuType_id }: { menuType_id?: string } = {}) => {

    const [columns, setColumns] = useState<any>([]);

    useEffect(() => {
        if (menuType_id) {
            setColumns([
                { key: 'no', label: 'No' },
                { key: 'name', label: "Name" },
                { key: 'action', label: 'Action' },
            ]);
        } else {
            setColumns([
                { key: 'no', label: 'No' },
                { key: 'name', label: "Name" },
                { key: 'sub_menu_types', label: 'Categories' },
                { key: 'action', label: 'Action' },
            ]);
        }
    }, [])

    const { allBlockKeywords } = useBlockedKeywords();
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [menuTypes, setMenuTypes] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState<any>(false);
    const [categoryToDelete, setCategoryToDelete] = useState<any>(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState({ name: '' });
    const [errors, setErrors] = useState<{ name?: string; description?: string }>({});
    const [categoryToEdit, setCategoryToEdit] = useState<any>(null);
    const [isAddMode, setIsAddMode] = useState(false);
    const [parentCategoryDetails, setParentCategoryDetails] = useState<any>(null);

    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowsPerPage);
    const startIdx = (currentPage - 1) * rowsPerPage;
    const endIdx = startIdx + rowsPerPage;
    const router = useRouter();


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
    }

    const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setErrors(prev => ({ ...prev, [name]: undefined }));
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
                setErrors(prev => ({ ...prev, [name]: undefined }));
            }
        }
        setEditForm(prev => ({ ...prev, [name]: value }));
    };



    const fetchMenuTypeData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        };
        try {
            if (menuType_id) {
                const reportData = await get(`/menu/type/${menuType_id}`);
                setMenuTypes(reportData.data.data.sub_menu_types || []);
                setTotalData(reportData.data.data.Total || 0);
                setParentCategoryDetails(reportData.data.data);
            } else {
                const reportData = await put("/menu/type", { ...payload, parent: true });
                setMenuTypes(reportData.data.data.MenuTypes);
                setTotalData(reportData.data.data.Total);
            }
        } catch (error: any) {
            _ERROR(error.response?.data?.message || 'Error fetching Menus');
        }
    };
    useEffect(() => {
        fetchMenuTypeData(currentPage, rowsPerPage, search);
    }, [search, rowsPerPage, currentPage, menuType_id]);


    const handleDeleteClick = (menutypes: any) => {
        setCategoryToDelete(menutypes);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!categoryToDelete) return;
        try {
            const delUsr = await del(`/menu/type/${categoryToDelete.id}`);
            if (delUsr) {
                _SUCCESS('Menu deleted successfully.');
                setDeleteModalOpen(false);
                setCategoryToDelete(null);
                fetchMenuTypeData(currentPage, rowsPerPage, search);
            }
        } catch (err: any) {
            _ERROR(err.response.data.message || 'Failed to delete menu.');
        }
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setCategoryToDelete(null);
    };


    const [open, setOpen] = useState(false);
    const errorTimeouts = useRef<{ [key: string]: NodeJS.Timeout }>({});

    const handleSaveCategory = async () => {
        const localErrors: any = {};

        if (!editForm.name) {
            localErrors.name = 'Name is required.';
        }
        if (errors.name) {
            localErrors.name = errors.name;
        }

        if (Object.keys(localErrors).length > 0) {
            setErrors(prev => ({ ...prev, ...localErrors }));
            return;
        }

        try {
            const payload: any = {
                name: editForm.name
            };
            if (menuType_id !== undefined || menuType_id !== null) {
                payload['parent_id'] = Number(menuType_id);

                if (categoryToEdit?.id) {
                    const res = await patch(`/menu/type/${categoryToEdit?.id}`, payload);
                    _SUCCESS('Menu updated successfully!');
                    fetchMenuTypeData(currentPage, rowsPerPage, search);
                } else {
                    await post('/menu/type', payload);
                    _SUCCESS('Menu added successfully!');
                    fetchMenuTypeData(currentPage, rowsPerPage, search);
                }

                setEditModalOpen(false);
                fetchMenuTypeData(currentPage, rowsPerPage, search);
                setCategoryToEdit(null);
            }
        } catch (err: any) {
            _ERROR(err.response?.data?.message || 'Failed to save menu.');
        }
    };

    return (
        <>
            <div className="dashtop_part">
                <h2 className='heading'>{menuType_id ? parentCategoryDetails?.Category?.name : `Category`}</h2>
                <div className="wraper">
                    <button
                        className="common_btn2"
                        onClick={
                            () => {
                                setEditForm({ name: '' });
                                setIsAddMode(true);
                                setEditModalOpen(true);
                            }
                        }
                    >
                        <i className="fa-solid fa-plus"></i>
                        {menuType_id ? `Add Category` : `Add Menu`}
                    </button>
                    {!menuType_id &&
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
                    }

                </div>
            </div>
            <div className=" " >
                <div className=" adminCard_table" >
                    <table className='table' >
                        <thead>
                            <tr className='' >
                                {
                                    menuType_id ? columns?.filter((fcol: any) => menuType_id && fcol?.key !== "sub_menu_types")
                                        .map((col: any, index: any) =>
                                            <th className='' key={index} > {col.label} </th>
                                        ) :
                                        columns?.map((col: any, index: any) =>
                                            <th className='' key={index} > {col.label} </th>
                                        )
                                }
                            </tr>
                        </thead>
                        <tbody>
                            {
                                menuTypes && menuTypes.length > 0 ? menuTypes.map((menutypes: any, idx) => (
                                    <tr key={idx} >
                                        <td className=''>
                                            {idx + 1}
                                        </td>
                                        < td className={`${menutypes?.sub_menu_types?.length > 0 ? "cursor-pointer font-semibold" : "cursor-pointer font-semibold"}`
                                        }
                                            onClick={() => router.push(menuType_id ? "" : `/admin/menu/${menutypes.id}`)}
                                        >
                                            {menutypes?.name || "--"
                                            }
                                        </td>
                                        {!menuType_id && (
                                            <td
                                                className="cursor-pointer"
                                                onClick={() => router.push(menuType_id ? "" : `/admin/menu/${menutypes.id}`)}
                                            >
                                                {menutypes?.sub_menu_types?.length > 0 ? (
                                                    <>
                                                        {menutypes.sub_menu_types.slice(0, 2).map((sub_cat: any, index: number) => (
                                                            <span key={sub_cat.id} className="!text-[var(--sk-secondary-color)] underline">
                                                                {sub_cat.name}
                                                                {index < Math.min(2, menutypes.sub_menu_types.length) - 1 ? ", " : ""}
                                                            </span>
                                                        ))}
                                                        {menutypes.sub_menu_types.length > 2 && (
                                                            <span className="!text-[var(--sk-secondary-color)] underline">
                                                                {" "}+{menutypes.sub_menu_types.length - 2} more
                                                            </span>
                                                        )}
                                                    </>
                                                ) : (
                                                    <span className="!text-[var(--sk-secondary-color)] underline">{`Add +`}</span>
                                                )}
                                            </td>
                                        )}
                                        < td >
                                            <div className='flex flex-row justify-center gap-2' >
                                                <CustomTooltip content="Edit" >
                                                    <i
                                                        className='cursor-pointer fa-solid fa-pen-to-square'
                                                        onClick={() => {
                                                            setCategoryToEdit(menutypes);
                                                            setEditForm({
                                                                name: menutypes.name || '',
                                                            });
                                                            setIsAddMode(false);
                                                            setEditModalOpen(true);
                                                        }}
                                                    ></i>
                                                </CustomTooltip>
                                                {
                                                    menuType_id &&
                                                    < CustomTooltip content="Delete" >
                                                        <i
                                                            className={`cursor-pointer  fa-solid fa-trash-can`}
                                                            onClick={() => {
                                                                handleDeleteClick(menutypes);
                                                            }}
                                                        ></i>
                                                    </CustomTooltip>
                                                }
                                            </div>
                                        </td>
                                    </tr>
                                )) :
                                    <tr>
                                        <td className='!text-center' colSpan={800}>No Data Found</td>
                                    </tr>
                            }
                        </tbody>
                    </table>
                </div>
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
                />
            </div>



            < CommonModal
                open={editModalOpen}
                onClose={() => {
                    setEditModalOpen(false)
                    setCategoryToEdit(null);
                    setErrors({});
                }}
                title={isAddMode ? (menuType_id ? 'Add Category' : 'Add Menu') : (menuType_id ? 'Edit Category' : 'Edit Menu')}
                className='!w-[95%] md:!w-[80%] lg:!max-w-[550px] !overflow-y-scroll common_modal_scrollbar'
            >
                <div>
                    <div className='flex flex-col gap-4 !overflow-y-scroll' >
                        <div className="" >
                            <CommonInput
                                name="name"
                                onChange={handleEditFormChange}
                                label="Name"
                                type="text"
                                value={editForm.name}
                                error={errors.name ? true : false}
                                errorMessage={errors.name}
                                requiredField
                            />
                        </div>
                    </div>
                    < div className='flex justify-end gap-4 !mt-5' >
                        <button className="common_btn2_active" onClick={() => {
                            setEditModalOpen(false);
                        }}> Cancel </button>
                        < button className="common_btn2" onClick={handleSaveCategory} color="primary" > {isAddMode ? 'Add' : 'Update'} </button>
                    </div>
                </div>

            </CommonModal >
            {/* Add or Edit Category Modal */}


            {/* Category delete Modal  */}
            <CommonModal
                open={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                title="Delete Menu"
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
        </>
    )
}

export default MenuContent