import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout/page"
import { accountColors, accountStatusList, approvalColors, approvalStatusList, roleColors, roleList } from '../../lib/seed.enum';
import { del, patch, put } from "@/lib/api";
import { _ERROR, _SUCCESS } from "@/lib/toastStyles";
import CustomTooltip from "../CommonComponent/CommonTooltip/CommonTooltip";
import { Funnel, Pencil, Trash2 } from "lucide-react";
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import CommonModal from "../CommonComponent/CommonModal/CommonModal";
import profileimg from "../../../src/assets/images/profile.jpg";
import { formatSmartDateTime } from "@/lib/common";
import Pagination from "./pagination";
import { FallbackImage } from "../CommonComponent/CommonImageErrorHandler/ImageErrorhandler";

type Props = {
    roleId?: string;
};
const columns = [
    { key: 'no', label: 'No' },
    { key: 'image', label: 'Profile' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone_no', label: 'Contact' },
    // { key: 'role', label: 'Role' },
    { key: 'account_status', label: 'Account Status' },
    { key: 'approval_status', label: 'Approval Status' },
    { key: 'register_date', label: 'Register Date' },
    { key: 'action', label: 'Action' },
];
export const UserListComponent = ({ roleId }: Props) => {
    const [search, setSearch] = useState('');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [users, setUsers] = useState([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<any>(null);

    const router = useRouter();
    const numericRoleId = Number(roleId);
    const role = roleList.find(r => r.id === numericRoleId);
    const roleTitle = role ? role.title.charAt(0).toUpperCase() + role.title.slice(1) : 'User';
    const totalPages = Math.ceil(totalUsers / rowsPerPage);

    const handlePrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const handleNext = () =>
        setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(totalUsers / rowsPerPage)));
    const handlePage = (page: number) => setCurrentPage(page);
    const handleFirst = () => setCurrentPage(1);
    const handleLast = () =>
        setCurrentPage(Math.ceil(totalUsers / rowsPerPage));
    const handleRowPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    let dynamicColumns = [...columns];
    if (numericRoleId === 4) {
        dynamicColumns = dynamicColumns.filter(col => col.key !== "phone_no");
        dynamicColumns.splice(dynamicColumns.length - 2, 0,
            { key: "orders", label: "Orders" },
            { key: "returns", label: "Returns" }
        );
    }

    const handleStatusChange = async (
        userId: number,
        field: "approval_status_id" | "account_status_id",
        statusId: string
    ) => {
        try {
            const payload = { [field]: Number(statusId) };
            const update = await patch(`/admin/user/${userId}`, payload);
            fetchUsersData(currentPage, rowsPerPage, search);
            _SUCCESS(`Status updated successfully.`);
        } catch (err: any) {
            _ERROR(err.response?.data?.message || "Failed to update status");
        }
    };

    const fetchUsersData = async (page: number, rowsPerPage: number, searchWord: string) => {
        const payload = {
            page,
            rowsPerPage,
            role_id: numericRoleId,
            search: searchWord
        }
        try {
            const usersData = await put("/admin/users", payload)
            setUsers(usersData.data.data.Users)
            setTotalUsers(usersData.data.data.Total)
        } catch (error: any) {
            _ERROR(error.response.data.messager)
        }
    }
    useEffect(() => {
        fetchUsersData(currentPage, rowsPerPage, search)
    }, [search, rowsPerPage, currentPage])

    const handleDeleteConfirm = async () => {
        if (!userToDelete) return;
        try {
            const delUsr = await del(`/admin/user/${userToDelete.id}`);
            if (delUsr) {
                _SUCCESS(`${roleTitle === "Buyer" ? "User" : roleTitle} deleted successfully.`);
                setDeleteModalOpen(false);
                setUserToDelete(null);
                fetchUsersData(currentPage, rowsPerPage, search);
            }
        } catch (error: any) {
            _ERROR(error?.response?.data?.message || `Failed to delete ${roleTitle !== "Buyer" ? roleTitle.charAt(0).toUpperCase() + roleTitle.slice(1) : "User"}`);
        }
    };
    const handleDeleteCancel = () => {
        setDeleteModalOpen(false);
        setUserToDelete(null);
    };
    const handleDeleteClick = (user: any) => {
        setUserToDelete(user);
        setDeleteModalOpen(true);
    };
    return (
        <>
            <AdminLayout>
                <div className="dashtop_part">
                    <h2 className='heading'>{`${roleTitle !== "Buyer" ? roleTitle.charAt(0).toUpperCase() + roleTitle.slice(1) : "Buyer"} Management`}</h2>
                    <div className="wraper">
                        <button
                            className="common_btn2"
                            onClick={() => router.push(`/admin/${role?.title}/new`)}
                        >
                            <i className="fa-solid fa-plus"></i>
                            {`Add ${roleTitle !== "Buyer" ? roleTitle.charAt(0).toUpperCase() + roleTitle.slice(1) : "Buyer"}`}
                        </button>
                        {/* <div className="flex justify-center items-center w-8 h-8 rounded-full">
                            <Funnel className="" />
                        </div> */}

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
                <div>
                    <CommonModal
                        open={deleteModalOpen}
                        onClose={handleDeleteCancel}
                        title={`Delete ${roleTitle !== "Buyer" ? roleTitle.charAt(0).toUpperCase() + roleTitle.slice(1) : "Buyer"}`}
                        className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
                    >
                        <p>Do you want to delete this record?</p>
                        <div className="flex justify-end gap-3">
                            <button className='common_btn2_active' onClick={handleDeleteCancel}>Cancel</button>
                            <button className='common_btn2' onClick={handleDeleteConfirm} color="error">Delete</button>
                        </div>
                    </CommonModal>

                    <>
                        <div className="adminCard_table">
                            <table className='table'>
                                <thead>
                                    <tr className=''>
                                        {dynamicColumns
                                            .filter(col => col.key !== 'approval_status' || Number(roleId) === 3)
                                            .map((col, index) => (
                                                <th className='' key={index}>{col.label}</th>
                                            ))}
                                    </tr>
                                </thead>
                                {/* <tbody>
                                    {users?.length > 0 ? users.map((user: any, idx) => {
                                        return (
                                            <tr
                                                className=''
                                                key={user.id}
                                            >
                                                <td className=''>
                                                    {idx + 1}
                                                </td>
                                                <td className="">
                                                    <div className="w-10 h-10 rounded-full overflow-hidden">
                                                        <FallbackImage src={user.image} defaultSrc={profileimg} height={150} width={150} />
                                                    </div>
                                                </td>
                                                <td className=''>
                                                    {user?.first_name || user?.last_name
                                                        ? `${user?.first_name || ''} ${user?.last_name || ''}`.trim()
                                                        : '--'}
                                                </td>
                                                <td className=''>
                                                    {user?.email || "--"}
                                                </td>
                                                <td className=''>
                                                    {user?.phone_no || "--"}
                                                </td>
                                                <td className="">
                                                    <span className={`${roleColors[user?.role?.title?.toLowerCase()]} badge capitalize`}>
                                                        {user?.role?.title === "buyer" ? "customer" : user?.role?.title}
                                                    </span>
                                                </td>

                                                <td>
                                                    <select
                                                        value={user?.account_status?.id || ""}
                                                        onChange={e => handleStatusChange(user.id, "account_status_id", e.target.value)}
                                                        className={`focus:outline-none rounded-full !w-[62%]  ${accountColors[user?.account_status?.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}
                                                    >
                                                        <option value="" disabled className='text-black'>Select Status</option>
                                                        {accountStatusList.map((status) => (
                                                            <option key={status.id} value={status.id}>
                                                                {status.title.charAt(0).toUpperCase() + status.title.slice(1)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                                {
                                                    numericRoleId == 3 && <td>
                                                        <select
                                                            value={user?.approval_status?.id || ""}
                                                            onChange={e => handleStatusChange(user.id, "approval_status_id", e.target.value)}
                                                            className={`focus:outline-none rounded-full !w-[60%] ${approvalColors[user?.approval_status?.title?.toLowerCase()] || 'bg-gray-100 text-gray-700'}`}
                                                        >
                                                            <option value="" disabled className='text-black' >Select Status</option>
                                                            {approvalStatusList.map((status) => (
                                                                <option key={status.id} value={status.id}>
                                                                    {status.title.charAt(0).toUpperCase() + status.title.slice(1)}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                }
                                                <td className=''>
                                                    {numericRoleId == 3
                                                        ? formatSmartDateTime(user?.sellerProfile?.created_at || user?.created_at) || "--"
                                                        : formatSmartDateTime(user?.created_at) || "--"}
                                                </td>
                                                <td className=''>
                                                    <div className='flex flex-row justify-center gap-2'>
                                                        <CustomTooltip content="Edit">
                                                            <i
                                                                className=" cursor-pointer fa-solid fa-pen-to-square"
                                                                onClick={() => router.push(`/admin/${role?.title}/${user.id}`)}
                                                            ></i>
                                                        </CustomTooltip>
                                                        <CustomTooltip content={user?.role?.title === "admin" ? "Cannot delete admin" : "Delete"}>
                                                            <i
                                                                className={`fa-solid fa-trash-can cursor-pointer ${user?.role?.title === "admin" ? "text-gray-400 cursor-not-allowed" : ""
                                                                    }`}
                                                                onClick={() => {
                                                                    if (user?.role?.title !== "admin") {
                                                                        handleDeleteClick(user);
                                                                    }
                                                                }}
                                                            ></i>
                                                        </CustomTooltip>

                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })
                                        :
                                        <tr>
                                            <td className='!text-center' colSpan={800}>No Data Found</td>
                                        </tr>
                                    }
                                </tbody> */}
                                <tbody>
                                    {users?.length > 0 ? users.map((user: any, idx) => (
                                        <tr key={user.id}>
                                            {dynamicColumns.map((col, index) => {
                                                switch (col.key) {
                                                    case "no":
                                                        return <td key={index}>{idx + 1}</td>;

                                                    case "image":
                                                        return (
                                                            <td key={index} className="flex items-center justify-center">
                                                                <div className="w-12 h-12 rounded-full overflow-hidden">
                                                                    <FallbackImage src={user.image} defaultSrc={profileimg} height={150} width={150} />
                                                                </div>
                                                            </td>
                                                        );

                                                    case "name":
                                                        const fullName = `${user?.first_name || ""} ${user?.last_name || ""}`.trim();
                                                        return (
                                                            <td key={index}>
                                                                {fullName ? fullName : "--"}
                                                                {user?.sellerProfile?.fake_seller && (
                                                                    <span className="text-[#FF4500]"> (Fake)</span>
                                                                )}
                                                            </td>
                                                        );

                                                    case "email":
                                                        return <td key={index}>{user?.email || "--"}</td>;

                                                    case "phone_no":
                                                        return <td key={index}>{user?.phone_no || "--"}</td>;

                                                    case "account_status":
                                                        return (
                                                            <td key={index}>
                                                                <select
                                                                    value={user?.account_status?.id || ""}
                                                                    onChange={e => handleStatusChange(user.id, "account_status_id", e.target.value)}
                                                                    className={`focus:outline-none rounded-full !w-[62%] ${accountColors[user?.account_status?.title?.toLowerCase()] || "bg-gray-100 text-gray-700"}`}
                                                                >
                                                                    <option value="" disabled>Select Status</option>
                                                                    {accountStatusList.map((status) => (
                                                                        <option key={status.id} value={status.id}>
                                                                            {status.title.charAt(0).toUpperCase() + status.title.slice(1)}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </td>
                                                        );

                                                    case "approval_status":
                                                        if (numericRoleId === 3) {
                                                            return (
                                                                <td key={index}>
                                                                    <select
                                                                        value={user?.approval_status?.id || ""}
                                                                        onChange={e => handleStatusChange(user.id, "approval_status_id", e.target.value)}
                                                                        className={`focus:outline-none rounded-full !w-[60%] ${approvalColors[user?.approval_status?.title?.toLowerCase()] || "bg-gray-100 text-gray-700"}`}
                                                                    >
                                                                        <option value="" disabled>Select Status</option>
                                                                        {approvalStatusList.map((status) => (
                                                                            <option key={status.id} value={status.id}>
                                                                                {status.title.charAt(0).toUpperCase() + status.title.slice(1)}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                </td>
                                                            );
                                                        }
                                                        return null;

                                                    case "register_date":
                                                        return (
                                                            <td key={index}>
                                                                {numericRoleId === 3
                                                                    ? formatSmartDateTime(user?.sellerProfile?.created_at || user?.created_at) || "--"
                                                                    : formatSmartDateTime(user?.created_at) || "--"}
                                                            </td>
                                                        );

                                                    case "orders":
                                                        return <td key={index}
                                                            className="cursor-pointer"
                                                            onClick={() => router.push(user?.totalOrders > 0 ? `/admin/orders?user=${user.id}` : ``)}
                                                        >

                                                            <div className="flex items-center gap-1 justify-center">
                                                                <span>{user?.totalOrders || 0}</span>
                                                                {user?.totalOrders > 0 && <i className="fa-solid fa-arrow-up-right-from-square common_link_color text-[12px]"></i>}
                                                            </div>
                                                        </td>;

                                                    case "returns":
                                                        return <td key={index}
                                                            className="cursor-pointer"
                                                            onClick={() => router.push(user?.returnOrders > 0 ? `/admin/orders?user=${user.id}&return=true` : "")}
                                                        >
                                                            <div className="flex items-center gap-1 justify-center">
                                                                <span>{user?.returnOrders || 0}</span>
                                                                {user?.returnOrders > 0 && <i className="fa-solid fa-arrow-up-right-from-square common_link_color text-[12px]"></i>}
                                                            </div>
                                                        </td>;

                                                    case "action":
                                                        return (
                                                            <td key={index}>
                                                                <div className="flex flex-row justify-center gap-2">
                                                                    <CustomTooltip content="Edit">
                                                                        <i
                                                                            className="cursor-pointer fa-solid fa-pen-to-square"
                                                                            onClick={() => router.push(`/admin/${role?.title}/${user.id}`)}
                                                                        ></i>
                                                                    </CustomTooltip>
                                                                    <CustomTooltip content={user?.role?.title === "admin" ? "Cannot delete admin" : "Delete"}>
                                                                        <i
                                                                            className={`fa-solid fa-trash-can cursor-pointer ${user?.role?.title === "admin" ? "text-gray-400 cursor-not-allowed" : ""}`}
                                                                            onClick={() => {
                                                                                if (user?.role?.title !== "admin") handleDeleteClick(user);
                                                                            }}
                                                                        ></i>
                                                                    </CustomTooltip>
                                                                </div>
                                                            </td>
                                                        );

                                                    default:
                                                        return null;
                                                }
                                            })}

                                        </tr>
                                    )) : (
                                        <tr>
                                            <td className="!text-center" colSpan={dynamicColumns.length}>
                                                No Data Found
                                            </td>
                                        </tr>
                                    )}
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
                            totalData={totalUsers}
                            rowPerPage={rowsPerPage}
                            handlePage={handlePage}
                            handlePrev={handlePrev}
                            handleNext={handleNext}
                            handleFirst={handleFirst}
                            handleLast={handleLast}
                            handleRowPerPage={handleRowPerPage}
                        // total={totalData}
                        />
                    </>
                </div>
            </AdminLayout>
        </>
    );
};