"use client";

import { del, patch, post, put } from "@/lib/api";
import { _ERROR, _SUCCESS } from "@/lib/toastStyles";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AdminLayout from "./AdminLayout/page";
import Image from "next/image";
import { StatusColors, statusList } from "@/lib/seed.enum";
import CustomTooltip from "../CommonComponent/CommonTooltip/CommonTooltip";
import { Pencil, Trash2 } from "lucide-react";
import CommonModal from "../CommonComponent/CommonModal/CommonModal";
import CommonInput from "../CommonComponent/CommonInput/CommonInput";
import ImageUploader from "./ImageUploader";
import defaultImage from "../../../src/assets/images/default_image.jpg";
import Pagination from "./pagination";
import { buildBlockedKeywordMessage } from "@/lib/common";
import { useBlockedKeywords } from "@/hooks/useBlockedKeywords";
import { FallbackImage } from "../CommonComponent/CommonImageErrorHandler/ImageErrorhandler";
import CommonTextarea from "../CommonComponent/CommonTextArea/CommonTextArea";


interface MetaDetails {
    meta_title: string;
    meta_keyword: string;
    meta_description: string;
};

interface MetadataState {
    // title: string;
    // description: string;
    applicationName: string;
    author: {
        name: string;
        url: string;
    };
    generator: string;
    // keywords: string[];
    referrer: string;
    themeColor: string;
    colorScheme: string;
    viewport: string;
    creator: string;
    publisher: string;
    openGraph: {
        title: string;
        description: string;
        url: string;
        siteName: string;
        image: {
            url: string;
            width: number;
            height: number;
            alt: string;
        };
        locale: string;
        type: string;
    };
    twitter: {
        card: string;
        title: string;
        description: string;
        creator: string;
        image: string;
    };
    verification: {
        google: string;
        yandex: string;
        yahoo: string;
    };
    alternates: {
        canonical: string;
        languages: {
            enUS: string;
            esES: string;
        };
    };
    icons: {
        icon: string;
        shortcut: string;
        apple: string;
    };
    manifest: string;
    appleWebApp: {
        capable: boolean;
        title: string;
        statusBarStyle: string;
    };
    robots: {
        index: boolean;
        follow: boolean;
        nocache: boolean;
    };
    formatDetection: {
        email: boolean;
        address: boolean;
        telephone: boolean;
    };
}


const CategoriesContent = ({ categoryId }: { categoryId?: string } = {}) => {

    const [columns, setColumns] = useState<any>([]);

    useEffect(() => {
        if (categoryId) {
            setColumns([
                { key: 'no', label: 'No' },
                { key: 'image', label: 'Image' },
                { key: 'name', label: "Value" },
                // { key: 'desc', label: 'Description' },
                { key: 'sub_categories', label: 'Sub Categories' },
                // { key: 'status', label: 'Status' },
                { key: 'count', label: 'Count' },
                { key: 'action', label: 'Action' },
            ]);
        } else {
            setColumns([
                { key: 'no', label: 'No' },
                { key: 'image', label: 'Image' },
                { key: 'name', label: 'Name' },
                // { key: 'desc', label: 'Description' },
                { key: 'sub_categories', label: 'Sub Categories' },
                { key: 'status', label: 'Status' },
                { key: 'count', label: 'Count' },
                { key: 'action', label: 'Action' },
            ]);
        }
    }, [])
    const column = [
        { key: 'no', label: 'No' },
        { key: 'image', label: 'Image' },
        { key: 'name', label: categoryId ? "Value" : 'Name' },
        // { key: 'desc', label: 'Description' },
        { key: 'sub_categories', label: 'Sub Categories' },
        { key: 'status', label: 'Status' },
        { key: 'count', label: 'Count' },
        { key: 'action', label: 'Action' },
    ];

    const { allBlockKeywords } = useBlockedKeywords();
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalData, setTotalData] = useState(0);
    const [categories, setCategories] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState<any>(false);
    const [categoryToDelete, setCategoryToDelete] = useState<any>(null);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editForm, setEditForm] = useState({ name: '', description: "", dropdown: '', dropdownName: '' });
    const [errors, setErrors] = useState<{ name?: string; description?: string }>({});
    const [dropdownOptions, setDropdownOptions] = useState<{ id: string, name: string }[]>([]);
    const [dropdownSearch, setDropdownSearch] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [categoryToEdit, setCategoryToEdit] = useState<any>(null);
    const [isAddMode, setIsAddMode] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [parentCategoryDetails, setParentCategoryDetails] = useState<any>(null);

    const [metaDetails, setMetaDetails] = useState<MetaDetails>({
        meta_title: '',
        meta_keyword: '',
        meta_description: '',
    })


    const [metadata, setMetadata] = useState<MetadataState | any>({
        // title: '',
        // description: '',
        applicationName: '',
        author: {
            name: '',
            url: ''
        },
        generator: '',
        // keywords: [],
        referrer: '',
        themeColor: '',
        colorScheme: '',
        viewport: '',
        creator: '',
        publisher: '',
        openGraph: {
            title: '',
            description: '',
            url: '',
            siteName: '',
            image: {
                url: '',
                width: 1200,
                height: 630,
                alt: ''
            },
            locale: 'en-US',
            type: ''
        },
        twitter: {
            card: '',
            title: '',
            description: '',
            creator: '',
            image: ''
        },
        verification: {
            google: '',
            yandex: '',
            yahoo: ''
        },
        alternates: {
            canonical: '',
            languages: {
                enUS: '',
                esES: ''
            }
        },
        icons: {
            icon: '',
            shortcut: '',
            apple: ''
        },
        manifest: '',
        appleWebApp: {
            capable: false,
            title: '',
            statusBarStyle: ''
        },
        robots: {
            index: true,
            follow: true,
            nocache: true
        },
        formatDetection: {
            email: false,
            address: false,
            telephone: false
        }
    });
    const resetToDefaults = () => {
        setMetadata({

            applicationName: '',
            author: {
                name: '',
                url: ''
            },
            generator: '',
            referrer: '',
            themeColor: '',
            colorScheme: '',
            viewport: '',
            creator: '',
            publisher: '',
            openGraph: {
                title: '',
                description: '',
                url: '',
                siteName: '',
                image: {
                    url: '',
                    width: 1200,
                    height: 630,
                    alt: ''
                },
                locale: 'en-US',
                type: ''
            },
            twitter: {
                card: '',
                title: '',
                description: '',
                creator: '',
                image: ''
            },
            verification: {
                google: '',
                yandex: '',
                yahoo: ''
            },
            alternates: {
                canonical: '',
                languages: {
                    enUS: '',
                    esES: ''
                }
            },
            icons: {
                icon: '',
                shortcut: '',
                apple: ''
            },
            manifest: '',
            appleWebApp: {
                capable: false,
                title: '',
                statusBarStyle: ''
            },
            robots: {
                index: false,
                follow: false,
                nocache: false
            },
            formatDetection: {
                email: false,
                address: false,
                telephone: false
            }
        });
    };



    const updateField = (path: string, value: any) => {
        setMetadata((prev: any) => {
            const keys = path.split(".");

            // recursive helper
            const updateRecursively = (obj: any, depth: number): any => {
                if (depth === keys.length - 1) {
                    return { ...obj, [keys[depth]]: value };
                }
                return {
                    ...obj,
                    [keys[depth]]: updateRecursively(obj[keys[depth]], depth + 1),
                };
            };

            return updateRecursively(prev, 0);
        });
    };

    const totalRows = totalData;
    const totalPages = Math.ceil(totalRows / rowsPerPage);
    const startIdx = (currentPage - 1) * rowsPerPage;
    const endIdx = startIdx + rowsPerPage;
    // const statusList = Object.values(Status);

    const router = useRouter();

    useEffect(() => {
        if (!editModalOpen) {
            setImagePreview(null);
            setImageFile(null);
        }
    }, [!editModalOpen])

    const statusColors: Record<string, string> = {
        active: 'bg-green-100 text-green-700',
        inactive: 'bg-red-100 text-red-700',
    };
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

        // Find any blocked keyword that exists in the full input (word match or substring match)
        const matchedKeywords = allBlockKeywords?.filter((keyword: any) =>
            trimmedInput.includes(keyword.toLowerCase())
        ) || [];

        if (matchedKeywords.length > 0) {
            const errorMsg = buildBlockedKeywordMessage(matchedKeywords);
            setErrors(prev => ({ ...prev, [name]: errorMsg }));

            // setTimeout(() => {
            //     setErrors(prev => ({ ...prev, [name]: undefined }));
            // }, 5000);
        } else {
            // Clear error if input is now clean
            if (errors[name as keyof typeof errors]) {
                setErrors(prev => ({ ...prev, [name]: undefined }));
            }
        }

        // Always update the input value regardless of error
        setEditForm(prev => ({ ...prev, [name]: value }));
    };



    const fetchCategoryData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            search: searchWord
        };
        try {
            if (categoryId) {
                const reportData = await put(`/category/${categoryId}`, payload);
                setCategories(reportData.data.data.SubCategories || []);
                setTotalData(reportData.data.data.Total || 0);
                setParentCategoryDetails(reportData.data.data);
            } else {
                const reportData = await put("/category", { ...payload, parent: true });
                setCategories(reportData.data.data.Categories);
                setTotalData(reportData.data.data.Total);
            }
        } catch (error: any) {
            _ERROR(error.response?.data?.message || 'Error fetching categories');
        }
    };
    useEffect(() => {
        fetchCategoryData(currentPage, rowsPerPage, search);
    }, [search, rowsPerPage, currentPage, categoryId]);



    useEffect(() => {
        const fetchDropdownOptions = async () => {
            try {
                const res = await put('/category', { search: dropdownSearch });
                const categories = res.data?.data?.Categories || [];
                setDropdownOptions(categories.map((cat: any) => ({ id: cat.id, name: cat.name })));
            } catch (err) {
                setDropdownOptions([]);
            }
        };
        if (editModalOpen && dropdownSearch.length > 0) {
            fetchDropdownOptions();
        } else {
            setDropdownOptions([]);
        }
    }, [dropdownSearch, editModalOpen]);

    const handleDeleteClick = (category: any) => {
        setCategoryToDelete(category);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!categoryToDelete) return;
        try {
            const delUsr = await del(`/category/${categoryToDelete.id}`);
            if (delUsr) {
                _SUCCESS('Category deleted successfully.');
                setDeleteModalOpen(false);
                setCategoryToDelete(null);
                fetchCategoryData(currentPage, rowsPerPage, search);
            }
        } catch (err: any) {
            _ERROR(err.response.data.message || 'Failed to delete category');
        }
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setCategoryToDelete(null);
    };


    const [open, setOpen] = useState(false);
    const errorTimeouts = useRef<{ [key: string]: NodeJS.Timeout }>({});

    console.log(categoryId, 'categoryId');
    // const handleSaveCategory = async () => {

    //     const errors: any = {};
    //     if (!editForm.name) {
    //         errors.name = 'Name is required.';
    //         clearTimeout(errorTimeouts.current.name); // Clear previous timeout if exists
    //         errorTimeouts.current.name = setTimeout(() => {
    //             setErrors(prev => ({ ...prev, name: undefined }));
    //         }, 3000);
    //     }

    //     // if (!editForm.description) {
    //     //     errors.description = 'Description is required.';
    //     //     clearTimeout(errorTimeouts.current.description); // Clear previous timeout if exists
    //     //     errorTimeouts.current.description = setTimeout(() => {
    //     //         setErrors(prev => ({ ...prev, description: undefined }));
    //     //     }, 3000);
    //     // }
    //     if (Object.keys(errors).length > 0) {
    //         setErrors(prev => ({ ...prev, ...errors }));
    //         return;
    //     }


    //     try {
    //         const formData = new FormData();
    //         formData.append('name', editForm.name);
    //         // formData.append('desc', editForm.description);
    //         if (imageFile) {
    //             formData.append('image', imageFile);
    //         }
    //         if (categoryId !== undefined) {
    //             formData.append('parent_id', categoryId);
    //         }
    //         // if (categoryId !== undefined) {
    //         //     await patch(`/category/${categoryToEdit?.id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    //         //     _SUCCESS('Category updated successfully!');
    //         // } else {
    //         //     await post('/category', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    //         //     _SUCCESS('Category added successfully!');
    //         // }

    //         if (categoryToEdit?.id) {
    //             await patch(`/category/${categoryToEdit?.id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    //             _SUCCESS('Category updated successfully!');
    //         } else {
    //             await post('/category', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    //             _SUCCESS('Category added successfully!');
    //         }
    //         setEditModalOpen(false);
    //         fetchCategoryData(currentPage, rowsPerPage, search);
    //         setCategoryToEdit(null);
    //         setImageFile(null);
    //         setImagePreview(null);
    //     } catch (err: any) {
    //         _ERROR(err.response?.data?.message || 'Failed to save category');
    //     }
    // };


    const handleSaveCategory = async () => {
        const localErrors: any = {};

        // Check if name is empty
        if (!editForm.name) {
            localErrors.name = 'Name is required.';
            // clearTimeout(errorTimeouts.current.name);
            // errorTimeouts.current.name = setTimeout(() => {
            //     setErrors(prev => ({ ...prev, name: undefined }));
            // }, 3000);
        }
        if (errors.name) {
            localErrors.name = errors.name;
        }

        // If any errors, prevent form submission
        if (Object.keys(localErrors).length > 0) {
            setErrors(prev => ({ ...prev, ...localErrors }));
            return;
        }

        // ✅ Proceed only if no errors
        // console.log(metadata, "metadataother")
        try {
            const formData = new FormData();
            formData.append('name', editForm.name);

            formData.append('meta_title', metaDetails.meta_title);
            formData.append('meta_description', metaDetails.meta_description);
            formData.append('meta_keyword', metaDetails.meta_keyword);
            formData.append('other_meta', JSON.stringify(metadata));

            if (imageFile) {
                formData.append('image', imageFile);
            }
            if (categoryId !== undefined) {
                formData.append('parent_id', categoryId);
            }

            console.log(imageFile, "sdfsdfsdf4345345")

            if (categoryToEdit?.id) {
                const res = await patch(`/category/${categoryToEdit?.id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                _SUCCESS('Category updated successfully!');
                fetchCategoryData(currentPage, rowsPerPage, search);
                console.log(res, "eygrfweyrtwr2378446")
                // const fetchCategoryData = async (page: number, rowsPerPage: number, searchWord: string) => {

            } else {
                await post('/category', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                _SUCCESS('Category added successfully!');
                fetchCategoryData(currentPage, rowsPerPage, search);
            }

            setEditModalOpen(false);
            fetchCategoryData(currentPage, rowsPerPage, search);
            setCategoryToEdit(null);
            setImageFile(null);
            setImagePreview(null);
            resetToDefaults();
            setMetaDetails({
                meta_title: '',
                meta_keyword: '',
                meta_description: '',
            });
        } catch (err: any) {
            _ERROR(err.response?.data?.message || 'Failed to save category');
        }
    };


    console.log(categoryToEdit, "categoryToEdit");


    const handleStatusChange = async (
        id: number,
        statusId: string
    ) => {
        try {
            const formData = new FormData();
            formData.append('status_id', statusId);
            const update = await patch(`/category/${id}`, formData);
            fetchCategoryData(currentPage, rowsPerPage, search);
            _SUCCESS(`Status updated successfully.`);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status");
        }
    };



    const BooleanInput: React.FC<{ value: boolean; onChange: (value: boolean) => void }> = ({ value, onChange }) => (
        <select
            value={value.toString()}
            onChange={(e) => onChange(e.target.value === 'true')}
            className=" border-none outline-none text-purple-400 font-mono"
        >
            <option value="true">true</option>
            <option value="false">false</option>
        </select>
    );






    return (
        <>
            {/* <AdminLayout> */}
            <div className="dashtop_part">
                <h2 className='heading'>{categoryId ? parentCategoryDetails?.Category?.name : `Category`}</h2>
                <div className="wraper">
                    <button
                        className="common_btn2"
                        onClick={
                            () => {
                                setEditForm({ name: '', description: '', dropdown: '', dropdownName: '' });
                                setIsAddMode(true);
                                setEditModalOpen(true);
                            }
                        }
                    >
                        <i className="fa-solid fa-plus"></i>
                        {categoryId ? `Add Sub Category` : `Add Category`}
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
            <div className=" " >
                <div className=" adminCard_table" >
                    <table className='table' >
                        <thead>
                            <tr className='' >
                                {
                                    categoryId ? columns?.filter((fcol: any) => categoryId && fcol?.key !== "sub_categories")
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
                                categories && categories.length > 0 ? categories.map((category: any, idx) => (
                                    <tr key={idx} >
                                        <td className=''>
                                            {idx + 1}
                                        </td>
                                        <td>
                                            <div className="w-10 h-10 rounded-full overflow-hidden" style={{ margin: "0 auto" }}>
                                                {/* <img
                                                    src={category?.image !== "" && category?.image !== null && category?.image !== undefined && category?.image}
                                                    alt="category_image"
                                                    width={150}
                                                    height={150}
                                                    className="object-cover"
                                                /> */}
                                                {/* <Image
                                                    src={category?.image !== "" && category?.image !== null && category?.image !== undefined && category?.image}
                                                    alt="category_image"
                                                    width={150}
                                                    height={150}
                                                    className="object-cover"
                                                /> */}
                                                <FallbackImage src={category?.image} defaultSrc={defaultImage} height={150} width={150} />
                                            </div>
                                        </td>
                                        < td className={`${category?.sub_categories?.length > 0 ? "cursor-pointer font-semibold" : "cursor-pointer font-semibold"}`
                                        }
                                            onClick={() => router.push(categoryId ? "" : `/admin/categories/${category.id}`)}
                                        >
                                            {category?.name || "--"
                                            }
                                        </td>
                                        {/* < td >
                                                            <span dangerouslySetInnerHTML={
                                                                {
                                                                    __html: category?.description || "--",
                                                                }
                                                            } />
                                                        </td> */}
                                        {!categoryId && (
                                            <td
                                                className="cursor-pointer"
                                                onClick={() => router.push(categoryId ? "" : `/admin/categories/${category.id}`)}
                                            >
                                                {category?.sub_categories?.length > 0 ? (
                                                    <>
                                                        {category.sub_categories.slice(0, 2).map((sub_cat: any, index: number) => (
                                                            <span key={sub_cat.id} className="!text-[var(--sk-secondary-color)] underline">
                                                                {sub_cat.name}
                                                                {index < Math.min(2, category.sub_categories.length) - 1 ? ", " : ""}
                                                            </span>
                                                        ))}
                                                        {category.sub_categories.length > 2 && (
                                                            <span className="!text-[var(--sk-secondary-color)] underline">
                                                                {" "}+{category.sub_categories.length - 2} more
                                                            </span>
                                                        )}
                                                    </>
                                                ) : (
                                                    <span className="!text-[var(--sk-secondary-color)] underline">{`Add +`}</span>
                                                )}
                                            </td>
                                        )}
                                        {!categoryId && < td >
                                            <select
                                                value={category?.status.id || ""}
                                                onChange={e => handleStatusChange(category.id, e.target.value)}

                                                className={`focus:outline-none rounded-full cursor-pointer ${categoryId ? "!w-1/4" : "!w-1/2"} ${StatusColors[category?.status.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}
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
                                        </td>}
                                        <td>
                                            {category?._count.products || 0}
                                        </td>
                                        < td >
                                            <div className='flex flex-row justify-center gap-2' >
                                                <CustomTooltip content="Edit" >
                                                    <i
                                                        className='cursor-pointer fa-solid fa-pen-to-square'
                                                        onClick={() => {
                                                            setCategoryToEdit(category);
                                                            setEditForm({
                                                                name: category.name || '',
                                                                description: category.description || '',
                                                                dropdown: '',
                                                                dropdownName: ''
                                                            });
                                                            setMetaDetails({
                                                                meta_title: category?.meta_data?.meta_title || '',
                                                                meta_keyword: category?.meta_data?.meta_keyword || '',
                                                                meta_description: category?.meta_data?.meta_description || '',
                                                            });
                                                            // category?.meta_data !== null ? setMetadata(category?.meta_data !== null && category?.meta_data?.other_meta) : resetToDefaults();
                                                            if (category?.meta_data !== null) {
                                                                setMetadata(category?.meta_data?.other_meta ?? {});
                                                            } else {
                                                                resetToDefaults();
                                                            }
                                                            setImagePreview(category?.image);
                                                            setIsAddMode(false);
                                                            setEditModalOpen(true);
                                                        }}
                                                    ></i>
                                                </CustomTooltip>
                                                < CustomTooltip content="Delete" >
                                                    <i
                                                        className={`cursor-pointer  fa-solid fa-trash-can`}
                                                        onClick={() => {
                                                            handleDeleteClick(category);
                                                        }}
                                                    ></i>
                                                </CustomTooltip>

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
                {/* <div>
                        <div className="table-pagination" >
                            <div className="rows-per-page" >
                                <label>Rows per page: </label>
                                < select value={rowsPerPage} onChange={(e) => setRowPerPage(Number(e.target.value))}>
                                    <option value={2}> 2 </option>
                                    < option value={5} > 5 </option>
                                    < option value={10} > 10 </option>
                                    < option value={25} > 25 </option>
                                    < option value={50} > 50 </option>
                                </select>
                            </div>
                            {
                                totalPages >= 1 && <div className="pagination-controls" >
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
                                </div>}
                        </div>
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
            {/* </AdminLayout > */}



            {/* Add or Edit Category Modal */}
            < CommonModal
                open={editModalOpen}
                onClose={() => {
                    setEditModalOpen(false)
                    setCategoryToEdit(null);
                    setErrors({});
                    resetToDefaults();
                    setMetaDetails({
                        meta_title: '',
                        meta_keyword: '',
                        meta_description: '',
                    });
                }}
                title={isAddMode ? (categoryId ? 'Add Sub Category' : 'Add Category') : (categoryId ? 'Edit Sub Category' : 'Edit Category')}
                className='!w-[95%] md:!w-[80%] lg:!max-w-[550px] !h-[70vh] !overflow-y-scroll common_modal_scrollbar'
            >
                <div>
                    <div className='flex flex-col gap-4 !h-[90vh] !overflow-y-scroll' >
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
                            {/* {errors.name && (
                                        <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                                    )} */}
                        </div>
                        {/* < div className="" >
                            <CommonInput
                                name="description"
                                onChange={handleEditFormChange}
                                label="Description"
                                value={editForm.description}
                                error={errors.description ? true : false}
                                errorMessage={errors.description}
                            />
                            {errors.description && (
                                <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                            )}
                        </div> */}
                        < div >
                            <ImageUploader
                                value={imageFile}
                                preview={imagePreview}
                                onChange={(file: any, preview: any) => {
                                    setImageFile(file);
                                    setImagePreview(preview);
                                }}
                            />
                        </div>
                        {/* {isAddMode && (
                            <div className="form_group">
                                <label htmlFor="edit-parent-category" className="block mb-1 font-medium">Parent Category</label>
                                <div ref={dropdownRef} style={{ position: 'relative' }}>
                                    <input
                                        id="edit-parent-category"
                                        type="text"
                                        placeholder="Select an option"
                                        value={dropdownSearch || (editForm.dropdownName || '')}
                                        onChange={e => {
                                            setDropdownSearch(e.target.value);
                                            setEditForm(f => ({ ...f, dropdown: '', dropdownName: e.target.value }));
                                            setDropdownOpen(true);
                                        }}
                                        onFocus={() => setDropdownOpen(true)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        autoComplete="off"
                                    />
                                    {dropdownOpen && dropdownOptions.length > 0 && (
                                        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', border: '1px solid #ccc', zIndex: 10, maxHeight: 180, overflowY: 'auto' }}>
                                            {dropdownOptions.map(opt => (
                                                <div
                                                    key={opt.id}
                                                    style={{ padding: 8, cursor: 'pointer' }}
                                                    onMouseDown={() => {
                                                        setEditForm(f => ({ ...f, dropdown: opt.id, dropdownName: opt.name }));
                                                        setDropdownSearch(opt.name);
                                                        setDropdownOpen(false);
                                                    }}
                                                >
                                                    {opt.name}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )} */}



                        {/* =============================================== Meta Details ====================================================================== */}

                        <CommonInput
                            name='metatitle'
                            label='Meta Title'
                            value={metaDetails.meta_title}
                            onChange={(e) => setMetaDetails({ ...metaDetails, meta_title: e.target.value })}
                            type="text"
                            // error={metaTitleError !== ""}
                            // errorMessage={metaTitleError}
                            // inputClass='!rounded-lg common_text_color '
                            className=''
                        />

                        <CommonTextarea
                            name='metakeyWord'
                            label='Meta Keyword (Comma separated)'
                            value={metaDetails?.meta_keyword}
                            onChange={(e) => setMetaDetails({ ...metaDetails, meta_keyword: e.target.value })}
                            className=''
                            rows={4}
                        // error={metaDescriptionError !== ""}
                        // errorMessage={metaDescriptionError}
                        // textAreaClass='!rounded-lg'
                        />
                        <CommonTextarea
                            name='metadescription'
                            label='Meta Description'
                            value={metaDetails?.meta_description}
                            onChange={(e) => setMetaDetails({ ...metaDetails, meta_description: e.target.value })}
                            className=''
                            rows={4}
                        // error={metaKeywordError !== ""}
                        // errorMessage={metaKeywordError}
                        // textAreaClass='!rounded-lg'
                        />

                        <p className="!mb-0">Other Metadata</p>
                        <div className="rounded-lg !p-2 font-mono text-sm overflow-x-auto common_border">
                            <div className="">{`{`}</div>

                            {/* Basic Fields */}
                            <div className="!ml-4">
                                {/* <div className="flex items-center">
                                    <span className="text-[var(--sk-secondary-color)]">title</span>

                                    <input
                                        type="text"
                                        value={metadata.title}
                                        onChange={(e) => updateField('title', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div> */}

                                {/* <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">description</span>

                                    <input
                                        type="text"
                                        value={metadata.description}
                                        onChange={(e) => updateField('description', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div> */}

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">applicationName</span>

                                    {/* <TextInput value={metadata.applicationName} onChange={(value) => updateField('applicationName', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.applicationName}
                                        onChange={(e) => updateField('applicationName', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                {/* Author Object */}
                                <div className="mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">author</span>
                                    <span className="">{`: {`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">name</span>

                                            {/* <TextInput value={metadata.author.name} onChange={(value) => updateField('author.name', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.author.name}
                                                onChange={(e) => updateField('author.name', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">url</span>

                                            {/* <TextInput value={metadata.author.url} onChange={(value) => updateField('author.url', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.author.url}
                                                onChange={(e) => updateField('author.url', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">generator</span>

                                    {/* <TextInput value={metadata.generator} onChange={(value) => updateField('generator', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.generator}
                                        onChange={(e) => updateField('generator', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                {/* Keywords Array */}
                                {/* <div className="mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">keywords</span>
                                    <span className="">{`: [`}</span>
                                    <div className="!ml-4 !mt-2">
                                        {metadata.keywords.map((keyword, index) => (
                                            <div key={index} className="flex items-center !mt-2">

                                               
                                                <input
                                                    type="text"
                                                    value={keyword}
                                                    onChange={(e) => updateKeywords(index, e.target.value)}
                                                    className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                />

                                                {index < metadata.keywords.length - 1 && <span className=""></span>}
                                                <button
                                                    onClick={() => removeKeyword(index)}
                                                    className="!ml-2 text-red-400 hover:text-red-300 text-xs"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            onClick={addKeyword}
                                            className="!mt-2 text-[var(--sk-secondary-color)] cursor-pointer font-bold hover:text-[var(--sk-secondary-color)] text-xs"
                                        >
                                            + Add keyword
                                        </button>
                                    </div>
                                    <span className="">{`],`}</span>
                                </div> */}

                                {/* More basic fields */}
                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">referrer</span>

                                    {/* <TextInput value={metadata.referrer} onChange={(value) => updateField('referrer', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.referrer}
                                        onChange={(e) => updateField('referrer', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">themeColor</span>

                                    {/* <TextInput value={metadata.themeColor} onChange={(value) => updateField('themeColor', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.themeColor}
                                        onChange={(e) => updateField('themeColor', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">colorScheme</span>

                                    {/* <TextInput value={metadata.colorScheme} onChange={(value) => updateField('colorScheme', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.colorScheme}
                                        onChange={(e) => updateField('colorScheme', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">viewport</span>

                                    {/* <TextInput value={metadata.viewport} onChange={(value) => updateField('viewport', value)} className="w-64" /> */}
                                    <input
                                        type="text"
                                        value={metadata.viewport}
                                        onChange={(e) => updateField('viewport', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">creator</span>

                                    {/* <TextInput value={metadata.creator} onChange={(value) => updateField('creator', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.creator}
                                        onChange={(e) => updateField('creator', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">publisher</span>

                                    {/* <TextInput value={metadata.publisher} onChange={(value) => updateField('publisher', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.publisher}
                                        onChange={(e) => updateField('publisher', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                {/* OpenGraph Object */}
                                <div className="mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">openGraph</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">title</span>

                                            {/* <TextInput value={metadata.openGraph.title} onChange={(value) => updateField('openGraph.title', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.title}
                                                onChange={(e) => updateField('openGraph.title', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">description</span>

                                            {/* <TextInput value={metadata.openGraph.description} onChange={(value) => updateField('openGraph.description', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.description}
                                                onChange={(e) => updateField('openGraph.description', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">url</span>

                                            {/* <TextInput value={metadata.openGraph.url} onChange={(value) => updateField('openGraph.url', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.url}
                                                onChange={(e) => updateField('openGraph.url', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">siteName</span>

                                            {/* <TextInput value={metadata.openGraph.siteName} onChange={(value) => updateField('openGraph.siteName', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.siteName}
                                                onChange={(e) => updateField('openGraph.siteName', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>

                                        {/* OpenGraph Image Object */}
                                        <div className="mt-1">
                                            <span className="text-[var(--sk-secondary-color)]">image</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">url</span>

                                                    {/* <TextInput value={metadata.openGraph.image.url} onChange={(value) => updateField('openGraph.image.url', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata.openGraph.image.url}
                                                        onChange={(e) => updateField('openGraph.image.url', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">width</span>
                                                    <span className="">: </span>
                                                    {/* <NumberInput value={metadata.openGraph.image.width} onChange={(value) => updateField('openGraph.image.width', value)} /> */}
                                                    <input
                                                        type="number"
                                                        value={metadata.openGraph.image.width}
                                                        onChange={(e) => updateField('openGraph.image.width', parseInt(e.target.value) || "")}
                                                        className="common_bodybg_color border-none outline-none text-blue-400 font-mono w-20 !px-2 rounded-[5px]"
                                                    />
                                                    <span className=""></span>
                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">height</span>
                                                    <span className="">: </span>
                                                    {/* <NumberInput value={metadata.openGraph.image.height} onChange={(value) => updateField('openGraph.image.height', value)} /> */}
                                                    <input
                                                        type="number"
                                                        value={metadata.openGraph.image.height}
                                                        onChange={(e) => updateField('openGraph.image.height', parseInt(e.target.value) || "")}
                                                        className="common_bodybg_color border-none outline-none text-blue-400 font-mono w-20 !px-2 rounded-[5px]"
                                                    />
                                                    <span className=""></span>
                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">alt</span>

                                                    {/* <TextInput value={metadata.openGraph.image.alt} onChange={(value) => updateField('openGraph.image.alt', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata.openGraph.image.alt}
                                                        onChange={(e) => updateField('openGraph.image.alt', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className=""></span>
                                        </div>

                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">locale</span>

                                            {/* <TextInput value={metadata.openGraph.locale} onChange={(value) => updateField('openGraph.locale', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.locale}
                                                onChange={(e) => updateField('openGraph.locale', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">type</span>

                                            {/* <TextInput value={metadata.openGraph.type} onChange={(value) => updateField('openGraph.type', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.openGraph.type}
                                                onChange={(e) => updateField('openGraph.type', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                {/* Twitter Object */}
                                <div className="mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">twitter</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">card</span>

                                            {/* <TextInput value={metadata.twitter.card} onChange={(value) => updateField('twitter.card', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.card}
                                                onChange={(e) => updateField('twitter.card', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">title</span>

                                            {/* <TextInput value={metadata.twitter.title} onChange={(value) => updateField('twitter.title', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.title}
                                                onChange={(e) => updateField('twitter.title', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">description</span>

                                            {/* <TextInput value={metadata.twitter.description} onChange={(value) => updateField('twitter.description', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.description}
                                                onChange={(e) => updateField('twitter.description', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">creator</span>

                                            {/* <TextInput value={metadata.twitter.creator} onChange={(value) => updateField('twitter.creator', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.creator}
                                                onChange={(e) => updateField('twitter.creator', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">image</span>

                                            {/* <TextInput value={metadata.twitter.image} onChange={(value) => updateField('twitter.image', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.twitter.image}
                                                onChange={(e) => updateField('twitter.image', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                {/* Verification Object */}
                                <div className="mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">verification</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">google</span>

                                            {/* <TextInput value={metadata.verification.google} onChange={(value) => updateField('verification.google', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.verification.google}
                                                onChange={(e) => updateField('verification.google', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">yandex</span>

                                            {/* <TextInput value={metadata.verification.yandex} onChange={(value) => updateField('verification.yandex', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.verification.yandex}
                                                onChange={(e) => updateField('verification.yandex', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">yahoo</span>

                                            {/* <TextInput value={metadata.verification.yahoo} onChange={(value) => updateField('verification.yahoo', value)} className="w-64" /> */}
                                            <input
                                                type="text"
                                                value={metadata.verification.yahoo}
                                                onChange={(e) => updateField('verification.yahoo', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                {/* Alternates Object */}
                                <div className="!mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">alternates</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">canonical</span>

                                            {/* <TextInput value={metadata.alternates.canonical} onChange={(value) => updateField('alternates.canonical', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.alternates.canonical}
                                                onChange={(e) => updateField('alternates.canonical', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="!mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">languages</span>
                                            <span className="">: {`{`}</span>
                                            <div className="!ml-4 !mt-2">
                                                <div className="flex items-center">
                                                    <span className="text-[var(--sk-secondary-color)]">{`'en-US'`}</span>

                                                    {/* <TextInput value={metadata.alternates.languages.enUS} onChange={(value) => updateField('alternates.languages.enUS', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata.alternates.languages.enUS}
                                                        onChange={(e) => updateField('alternates.languages.enUS', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                                <div className="flex items-center !mt-2">
                                                    <span className="text-[var(--sk-secondary-color)]">{`'es-ES'`}</span>

                                                    {/* <TextInput value={metadata.alternates.languages.esES} onChange={(value) => updateField('alternates.languages.esES', value)} /> */}
                                                    <input
                                                        type="text"
                                                        value={metadata.alternates.languages.esES}
                                                        onChange={(e) => updateField('alternates.languages.esES', e.target.value)}
                                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                                    />

                                                </div>
                                            </div>
                                            <span className="">{`}`}</span>
                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                {/* Icons Object */}
                                <div className="mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">icons</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">icon</span>

                                            {/* <TextInput value={metadata.icons.icon} onChange={(value) => updateField('icons.icon', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.icons.icon}
                                                onChange={(e) => updateField('icons.icon', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">shortcut</span>

                                            {/* <TextInput value={metadata.icons.shortcut} onChange={(value) => updateField('icons.shortcut', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.icons.shortcut}
                                                onChange={(e) => updateField('icons.shortcut', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">apple</span>

                                            {/* <TextInput value={metadata.icons.apple} onChange={(value) => updateField('icons.apple', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.icons.apple}
                                                onChange={(e) => updateField('icons.apple', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                <div className="flex items-center !mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">manifest</span>

                                    {/* <TextInput value={metadata.manifest} onChange={(value) => updateField('manifest', value)} /> */}
                                    <input
                                        type="text"
                                        value={metadata.manifest}
                                        onChange={(e) => updateField('manifest', e.target.value)}
                                        className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                    />

                                </div>

                                {/* Apple Web App Object */}
                                <div className="mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">appleWebApp</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">capable</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.appleWebApp.capable} onChange={(value) => updateField('appleWebApp.capable', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">title</span>

                                            {/* <TextInput value={metadata.appleWebApp.title} onChange={(value) => updateField('appleWebApp.title', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.appleWebApp.title}
                                                onChange={(e) => updateField('appleWebApp.title', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">statusBarStyle</span>

                                            {/* <TextInput value={metadata.appleWebApp.statusBarStyle} onChange={(value) => updateField('appleWebApp.statusBarStyle', value)} /> */}
                                            <input
                                                type="text"
                                                value={metadata.appleWebApp.statusBarStyle}
                                                onChange={(e) => updateField('appleWebApp.statusBarStyle', e.target.value)}
                                                className={`common_bodybg_color border-none outline-none text-green-600 !px-2 rounded-[5px] font-mono !ml-2 min-w-[250px] `}
                                            />

                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                {/* Robots Object */}
                                <div className="!mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">robots</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">index</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.robots.index} onChange={(value) => updateField('robots.index', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">follow</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.robots.follow} onChange={(value) => updateField('robots.follow', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">nocache</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.robots.nocache} onChange={(value) => updateField('robots.nocache', value)} />
                                        </div>
                                    </div>
                                    <span className="">{`},`}</span>
                                </div>

                                {/* Format Detection Object */}
                                <div className="!mt-2">
                                    <span className="text-[var(--sk-secondary-color)]">formatDetection</span>
                                    <span className="">: {`{`}</span>
                                    <div className="!ml-4 !mt-2">
                                        <div className="flex items-center">
                                            <span className="text-[var(--sk-secondary-color)]">email</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.formatDetection.email} onChange={(value) => updateField('formatDetection.email', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">address</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.formatDetection.address} onChange={(value) => updateField('formatDetection.address', value)} />
                                            <span className="">,</span>
                                        </div>
                                        <div className="flex items-center !mt-2">
                                            <span className="text-[var(--sk-secondary-color)]">telephone</span>
                                            <span className="">: </span>
                                            <BooleanInput value={metadata.formatDetection.telephone} onChange={(value) => updateField('formatDetection.telephone', value)} />
                                        </div>
                                    </div>
                                    <span className="">{`}`}</span>
                                </div>

                            </div>
                            <div className="">{`}`}</div>
                        </div>
                    </div>
                    < div className='flex justify-end gap-4 !mt-5' >
                        <button className="common_btn2_active" onClick={() => {
                            setEditModalOpen(false);
                            setImageFile(null);
                            setImagePreview(null);
                            resetToDefaults();
                            setMetaDetails({
                                meta_title: '',
                                meta_keyword: '',
                                meta_description: '',
                            });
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
                title="Delete Category"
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
            {/* Category delete Modal  */}


        </>
    )
}

export default CategoriesContent