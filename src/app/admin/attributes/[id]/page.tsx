"use client";

import { useEffect, useState } from 'react';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import { Button } from '@/components/ui/button';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { X } from "lucide-react";
import { del, patch, put } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { useParams } from 'next/navigation';
import { buildBlockedKeywordMessage } from '@/lib/common';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
import Pagination from '@/components/adminComponents/pagination';

export default function AttributesValue() {
    return (
        <AuthGuard>
            <AttributesValueContent />
        </AuthGuard>
    );
}

const AttributesValueContent = () => {
    const params = useParams();
    const { id } = params;
    // console.log(id, "attributeid")

    // ================================== attribute modal open state and methods ===================================
    const [openAddAttributeModal, setAddAttributeModal] = useState<boolean>(false)
    const handleAddAttributeModalOpen = () => {
        setAddAttributeModal(true)
    }
    const handleAddAttributeModalClose = () => {
        setAddAttributeModal(false)
    }

    // ================================= Fetch Attribute data =======================================
    const [allAttributes, setAllAttributes] = useState<any>(null);
    const [attributeTitle, setAttributeTitle] = useState<string>("");

    // ===================================== search and pagination details ============================
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const { allBlockKeywords } = useBlockedKeywords();



    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, totalPages));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(totalPages);
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const getAllAttributeData = async () => {
        const payload = {
            "page": currentPage,
            "rowsPerPage": rowsPerPage,
            "search": debouncedSearch
        }
        try {
            const res = await put(`/attributes/${id}`, payload);
            if (res?.data?.success) {
                // console.log("Attribute data:", res?.data?.data)
                setAllAttributes(res?.data?.data);
                setAttributeTitle(res?.data?.data?.Terms?.[0]?.name);
            }
        } catch (error) {

        }
    };

    useEffect(() => {
        getAllAttributeData();
    }, [rowsPerPage, currentPage, debouncedSearch])


    // function to fetch trial requests
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const totalPages = Math.ceil(parseInt(allAttributes?.Total) / rowsPerPage);
    // ===================================== pagination details ========================================

    // =================================== attribute crud operation state and methods ===================================
    const [attributeName, setAttributeName] = useState<string>("");
    const [attributeValue, setAttributeValue] = useState<string>("");
    const [attributeList, setAttributeList] = useState<any>([]);
    const [attributeNameError, setAttributeNameError] = useState<string>("");
    const [attributeValuesError, setAttributeValuesError] = useState<string>("");
    const [attributeDetails, setAttributeDetails] = useState<any>(null);
    const [openDeleteModal, setOpenDeleteModal] = useState(false);

    useEffect(() => {
        if (!openAddAttributeModal) {
            setAttributeDetails(null);
            setAttributeName("");
            setAttributeValue("");
            setAttributeList([]);
            setAttributeNameError("");
        }

    }, [!openAddAttributeModal])

    const handleAttributeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (!value) return;
        setAttributeValue(value);
        const hexColorRegex = /^#([0-9A-Fa-f]{3}){1,2}$/;
        console.log("value", value);

        if (value && !hexColorRegex.test(value)) {
            setAttributeValuesError("Enter a valid color");
            return false;
        } else {
            setAttributeValuesError('');
        }
    };
    const handleAddAttribute = () => {
        const value = attributeValue.trim();

        if (!value) return;

        if (id === "1") {
            const hexColorRegex = /^#([0-9A-Fa-f]{3}){1,2}$/;
            if (!hexColorRegex.test(value)) {
                setAttributeValuesError("Enter a valid color");
                return;
            } else {
                setAttributeValuesError('');
            }
        }

        if (attributeList.includes(value)) {
            setAttributeValuesError(`The value "${value}" is already added.`);
            setTimeout(() => setAttributeValuesError(""), 3000);
            return;
        }

        if (allBlockKeywords?.includes(value.toLowerCase())) {
            setAttributeValuesError(buildBlockedKeywordMessage([value]));
            setTimeout(() => setAttributeValuesError(""), 5000);
            return;
        }

        setAttributeList((prev: any) => [...prev, value]);
        setAttributeValue("");
    };

    const handleValueKeyPress = (e: any) => {
        if (e.key === "Enter" && attributeValue.trim() !== "") {
            e.preventDefault();
            handleAddAttribute();
        }
    };

    const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target.value;
        const parts = input.split(",").map(p => p.trim());

        // Keep the last partial input
        const lastValue = parts[parts.length - 1];

        // Check and filter out blocked keywords
        const newValues = parts.slice(0, -1).filter((val) => {
            if (!val || attributeList.includes(val)) return false;
            if (allBlockKeywords?.includes(val.toLowerCase())) {
                setAttributeValuesError(buildBlockedKeywordMessage([val]));
                setTimeout(() => setAttributeValuesError(""), 5000);
                return false;
            }
            return true;
        });

        if (newValues.length > 0) {
            setAttributeList((prev: any) => [...prev, ...newValues]);
        }

        setAttributeValue(lastValue);
    };


    const removeAttribute = (value: any) => {
        setAttributeList((prev: any) => prev.filter((val: any) => val !== value));
    };

    // ==================================== attribute create and update method ===================================
    const handleSubmit = async () => {
        // const payload = {
        //     name: attributeName,
        //     values: attributeList,
        // };
        const payload: any = {}
        // console.log("Submitted Payload:", payload);


        // if (attributeName.trim() === "" && attributeList.length === 0 && attributeDetails !== null) {
        //     setAttributeNameError("Attribute name is required.");
        //     setAttributeValuesError("Minimum one attribute value is required.");
        //     setTimeout(() => {
        //         setAttributeNameError("");
        //         setAttributeValuesError("");
        //     }, 3000);
        //     return;
        // }

        if (attributeName.trim() === "" && attributeDetails !== null) {
            setAttributeNameError("Attribute name is required.");
            setTimeout(() => {
                setAttributeNameError("");
            }, 3000);
            return;
        }

        if (attributeList.length === 0 && attributeDetails === null) {
            setAttributeValuesError("Minimum one attribute value is required.");
            setTimeout(() => {
                setAttributeValuesError("");
            }, 3000);
            return;
        }
        // console.log("SubmittedPayload:", payload);
        // return
        if (attributeDetails !== null && attributeDetails !== undefined && attributeDetails?.id) {
            payload.name = attributeName;
            // console.log("SubmittedPayload:", payload);
            // return
            try {
                const res = await patch(`/attributes/term/${attributeDetails?.id}`, payload);
                if (res?.data?.success) {
                    _SUCCESS(res?.data?.message || "Attribute added successfully.");
                    getAllAttributeData();
                }
                setAddAttributeModal(false);
            } catch (error: any) {
                if (error?.status === 401) {
                    _ERROR("You are logged out. Please login again.");
                    console.log(error, 'Error fetching trial requests');
                } else {
                    _ERROR(error?.response?.data?.message);
                }
            }
            // Your backend call goes here
            setAttributeName("");
            setAttributeValue("");
            setAttributeList([]);
            setAttributeDetails(null);
        } else {
            payload.name = attributeTitle;
            payload.values = attributeList;
            // console.log("SubmittedPayload:", payload);
            // return
            try {
                const res = await patch(`/attributes/${id}`, payload);
                if (res?.data?.success) {
                    _SUCCESS(res?.data?.message || "Attribute added successfully.");
                    getAllAttributeData();
                }
                setAddAttributeModal(false);
            } catch (error: any) {
                if (error?.status === 401) {
                    _ERROR("You are logged out. Please login again.");
                    console.log(error, 'Error fetching trial requests');
                } else {
                    _ERROR(error?.response?.data?.message);
                }
            }
            // Your backend call goes here
            setAttributeName("");
            setAttributeValue("");
            setAttributeList([]);
            setAttributeDetails(null);
        }
    };
    // ==================================== attribute create and update method ===================================

    const handleClose = () => {
        setAddAttributeModal(false);
        setAttributeValuesError('');
    };




    // =================================== update attribute =========================================
    const updateAttributeHandler = (attribute: any) => {
        // console.log(attribute, "attributeDetails")
        setAttributeName(attribute?.name);
        setAttributeDetails(attribute);
        setAddAttributeModal(true);
    }
    // =================================== update attribute =========================================


    // =================================== delete attribute =========================================
    const deleteAttributeModalOpenHandler = (attribute: any) => {
        setAttributeDetails(attribute);
        setOpenDeleteModal(true);
    }

    const deleteAttribute = async () => {
        try {
            const res = await del(`/attributes/term/${attributeDetails?.id}`);
            if (res?.data?.success) {
                _SUCCESS(res?.data?.message || "Attribute deleted successfully.");
                getAllAttributeData();
                setAttributeDetails(null);
                setOpenDeleteModal(false);
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
                console.log(error, 'Error fetching trial requests');
            } else {
                _ERROR(error?.response?.data?.message);
            }
        }
    }
    // =================================== delete attribute =========================================


    // =================================== attribute crud operation state and methods ===================================








    return (
        <>
            <AdminLayout>
                <div className=" " >

                    <div className='sub_heading_box_container flex justify-between items-center !my-4' >
                        <h2 className='heading' > Attribute: {attributeTitle} </h2>
                        <div className='wraper'>
                            <button onClick={handleAddAttributeModalOpen} className=' common_btn2'>
                                <i className="fa-solid fa-plus"></i>
                                {`Add Attribute`}
                            </button>
                        </div>

                        {/* <div className='searchbar_box'>
                            <input
                                type='search'
                                placeholder='Search here'
                                value={searchTerm}
                                onChange={(e: any) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                            <span className='search_btn btn'></span>
                        </div> */}

                        {/* <div className='filter_box'>

                        </div> */}
                    </div>

                </div>

                < div className="adminCard_table" >
                    <table className='table' >
                        <thead>
                            <tr className='' >
                                <th>No </th>
                                <th>Value </th>
                                <th> Slug </th>
                                <th> Action </th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                allAttributes?.Terms?.[0]?.attributeTerms && allAttributes?.Terms?.[0]?.attributeTerms?.length > 0 ? allAttributes?.Terms?.[0]?.attributeTerms?.map((row: any, idx: number) => (
                                    <tr key={row?.id} className='common_border_color border-b custom-table_body_tr !p-4'>
                                        <td>
                                            <span>{idx + 1} </span>
                                        </td>
                                        <td className="flex justify-center">
                                            {id === "1" ? (
                                                <div className="flex items-center gap-2 justify-start">
                                                    <span
                                                        className="w-6 h-6 rounded-md border flex-shrink-0"
                                                        style={{ backgroundColor: row?.name }}
                                                    ></span>
                                                </div>
                                            ) : (
                                                <span className="text-sm">{row?.name}</span>
                                            )}
                                        </td>
                                        < td >
                                            <span>{id === "1" ? `#${row?.slug}` : row?.slug} </span>
                                        </td>
                                        < td className=' '>
                                            <div className='flex flex-wrap gap-2 justify-center' >
                                                < CustomTooltip content="Edit" >
                                                    <i
                                                        className='cursor-pointer fa-solid fa-pen-to-square'
                                                        onClick={() => updateAttributeHandler(row)}
                                                    ></i>
                                                </CustomTooltip>
                                                < CustomTooltip content="Delete" >
                                                    <i
                                                        className='cursor-pointer fa-solid fa-trash-can'
                                                        onClick={() => deleteAttributeModalOpenHandler(row)}
                                                    ></i>
                                                </CustomTooltip>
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
                <Pagination
                    currentPage={currentPage}
                    totalData={allAttributes?.Total}
                    rowPerPage={rowsPerPage}
                    handlePage={handlePage}
                    handlePrev={handlePrev}
                    handleNext={handleNext}
                    handleFirst={handleFirst}
                    handleLast={handleLast}
                    handleRowPerPage={handleRowPerPage}
                // total={totalData}
                />
                {/* <div className="table-pagination">
                    <div className="rows-per-page">
                        <label>Rows per page:</label>
                        <select value={rowsPerPage} onChange={(e) => setRowsPerPage(Number(e.target.value))}>
                            <option value={2}>2</option>
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                    </div>
                    {totalPages >= 1 && <div className="pagination-controls">
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            <i className="fa-solid fa-chevron-left"></i>
                        </button>

                        <span>{currentPage} / {`${totalPages}`}</span>

                        <button
                            onClick={() => setCurrentPage((p) => (p < totalPages ? p + 1 : p))}
                            disabled={currentPage === totalPages}
                        >
                            <i className="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>}
                </div> */}



                {/* <CommonModal open={openAddAttributeModal} onClose={handleClose} title={attributeDetails !== null && attributeDetails?.id ? "Update Attribute" : "Add Attribute"} >
                    <div className='cardbox' >
                        < div className="grid gap-4 py-4" >
                            {attributeDetails !== null && attributeDetails?.id && <div className="grid gap-2" >
                                <CommonInput
                                    label='Name'
                                    value={attributeName}
                                    onChange={(e) => setAttributeName(e.target.value)}
                                    name='attributeName'
                                    type='text'
                                    error={attributeNameError.length > 0}
                                    errorMessage={attributeNameError}
                                    requiredField
                                />
                            </div>}
                            {
                                attributeDetails === null && <div className="grid gap-2 inputrelativeox" >
                                    <CommonInput
                                        label='Value'
                                        value={attributeValue}
                                        onChange={handleValueChange}
                                        onKeyDown={handleValueKeyPress}
                                        name='attributeValue'
                                        type='text'
                                        error={attributeValuesError?.length > 0
                                        }
                                        errorMessage={attributeValuesError}
                                        requiredField
                                    />
                                    <span className='text-[11px] italic' > Separate values with commas </span>
                                    < button className='btn common_btn2_active' onClick={handleAddAttribute} >
                                        <span>Add </span>
                                    </button>
                                </div>}

                            {
                                attributeList.length > 0 && (
                                    <div className="flex flex-wrap w-full gap-4 mt-2" >
                                        {
                                            attributeList.map((val: any, idx: any) => (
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

                        < div className='flex justify-end gap-4 !mt-5' >
                            <Button onClick={handleClose} className='btn common_btn2_active' >
                                Close
                            </Button>
                            < Button onClick={handleSubmit} className='btn common_btn2 ' >
                                {attributeDetails !== null && attributeDetails?.id ? "Update" : "Submit"}
                            </Button>
                        </div>
                    </div>
                </CommonModal> */}
                <CommonModal
                    open={openAddAttributeModal}
                    onClose={handleClose}
                    title={attributeDetails !== null && attributeDetails?.id ? "Update Attribute" : "Add Attribute"}
                    className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
                >
                    <div className="cardbox">
                        <div className="grid gap-4 py-4">
                            {attributeDetails !== null && attributeDetails?.id && (
                                <div className="grid gap-2">
                                    <CommonInput
                                        label="Name"
                                        value={attributeName}
                                        onChange={(e) => setAttributeName(e.target.value)}
                                        name="attributeName"
                                        type="text"
                                        error={attributeNameError.length > 0}
                                        errorMessage={attributeNameError}
                                        requiredField
                                    />
                                </div>
                            )}

                            {/* If adding new attribute */}
                            {attributeDetails === null && (
                                <div className="grid gap-2 inputrelativeox">
                                    {id === "1" ? (
                                        <>
                                            {/* <div className="box">
                                                <CommonInput
                                                    label='Value'
                                                    name='attributeValue'
                                                    value={attributeValue}
                                                    onKeyDown={handleValueKeyPress}
                                                    onChange={(e) => setAttributeValue(e.target.value)}
                                                    type="color"
                                                    error={attributeValuesError?.length > 0
                                                    }
                                                    errorMessage={attributeValuesError}
                                                    requiredField
                                                />
                                            </div>
                                            <button
                                                className="btn common_btn2_active mt-2"
                                                onClick={handleAddAttribute}
                                            >
                                                <span>Add</span>
                                            </button> */}
                                            <div className="box">
                                                <CommonInput
                                                    label='Value'
                                                    name='attributeValue'
                                                    value={attributeValue}
                                                    onChange={handleAttributeChange}
                                                    type='text'
                                                    error={attributeValuesError?.length > 0
                                                    }
                                                    errorMessage={attributeValuesError}
                                                    requiredField
                                                />
                                                <input
                                                    type="color"
                                                    value={`${(attributeValue || '#000000')}`}
                                                    onChange={(e) => setAttributeValue(e.target.value)}
                                                    name="attributeValue"
                                                    className=" absolute top-[8px] right-[100px] !rounded !h-[30px] !w-[28px] !p-0 !border-none !appearance-none !outline-none"
                                                />
                                                <button
                                                    className="btn common_btn2_active mt-2"
                                                    onClick={handleAddAttribute}
                                                >
                                                    <span>Add</span>
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <CommonInput
                                                label="Value"
                                                value={attributeValue}
                                                onChange={handleValueChange}
                                                onKeyDown={handleValueKeyPress}
                                                name="attributeValue"
                                                type="text"
                                                error={attributeValuesError?.length > 0}
                                                errorMessage={attributeValuesError}
                                                requiredField
                                            />
                                            <span className="text-[11px] italic">
                                                Separate values with commas
                                            </span>
                                            <button
                                                className="btn common_btn2_active"
                                                onClick={handleAddAttribute}
                                            >
                                                <span>Add</span>
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Preview attribute list */}
                            {attributeList.length > 0 && (
                                <div className="flex flex-wrap w-full gap-4 mt-2">
                                    {attributeList.map((val: any, idx: any) => (
                                        <div
                                            key={idx}
                                            className="flex items-center relative !px-4 rounded-md py-1 text-sm common_border"
                                        >
                                            {id === "1" ? (
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="w-6 h-6 rounded-md"
                                                        style={{ backgroundColor: `${val}` }}
                                                    ></span>
                                                </div>
                                            ) : (
                                                <span className="mr-2">{val}</span>
                                            )}

                                            <X
                                                className="w-3 h-3 cursor-pointer hover:text-pink-500 absolute -top-2 -right-2 rounded-full common_border common_btn_bg"
                                                onClick={() => removeAttribute(val)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-4 !mt-5">
                            <Button onClick={handleClose} className="btn common_btn2_active">
                                Close
                            </Button>
                            <Button onClick={handleSubmit} className="btn common_btn2">
                                {attributeDetails !== null && attributeDetails?.id ? "Update" : "Submit"}
                            </Button>
                        </div>
                    </div>
                </CommonModal>

                {/* Delete modal */}
                <CommonModal
                    open={openDeleteModal}
                    onClose={() => setOpenDeleteModal(false)}
                    title="Delete Attribute"
                    className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
                >
                    <div>
                        <p>
                            {`Attribute Name: ${attributeDetails?.name}`}
                        </p>
                        <p>
                            {'Are you sure you want to delete this attribute? This action cannot be undone.'}
                        </p>
                        < div className='flex justify-end gap-4 !mt-5' >
                            <button className="common_btn2_active" onClick={() => setOpenDeleteModal(false)}> Cancel </button>
                            < button className="common_btn2" onClick={deleteAttribute} > Delete </button>
                        </div>
                    </div>
                </CommonModal>
                {/* Delete modal */}

            </AdminLayout>
        </>
    )
}
