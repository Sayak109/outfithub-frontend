"use client";
import ClientLayout from '@/components/clientComponents/Layout/page'
import { del, get, patch, post } from '@/lib/api';
import React, { use, useEffect, useState } from 'react';
import { Home, Briefcase, Edit, Trash2, Star, User, CircleUser, Smartphone, Building2, MapPinHouse, MapPin, Plus, HomeIcon, Building, LocateIcon, LocationEditIcon } from "lucide-react";
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import { add } from 'date-fns';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonSelect from '@/components/CommonComponent/CommonInput/CommonSelectDropwown';
import axios from 'axios';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';
import { checkNumber } from '@/lib/common';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import ToggleSetting from '@/components/adminComponents/ToggleSetting';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import noAddressFoundImage from "../../assets/images/no_order_found.png"
import Image from 'next/image';


type AddressCardProps = {
    id: string;
    address_type: "BILLING" | "SHIPPING";
    metadata: {
        address1: string;
        first_name: string;
        last_name: string;
        mobile_no: number;
        city: string;
        state: string;
        landmark?: string;
        pincode: number;
        type: "home" | "work";
    };
    isDefault?: boolean;
    onEdit?: (metadata: any) => void;
    onDelete?: (metadata: any) => void;
    onSetDefault?: (id: string) => void;
};

const UserAddress = () => {

    const [tab, setTab] = useState("SHIPPING");

    const [shippingAddress, setShippingAddress] = useState([]);
    const [billingAddress, setBillingAddress] = useState([]);

    const getUserAddress = async () => {
        try {
            const res = await get(`/customer/address`);
            if (res?.data?.success) {
                const address = res?.data?.data;
                const allShipping = address?.filter((adrs: any) => adrs?.address_type === "SHIPPING");
                const allBillinging = address?.filter((adrs: any) => adrs?.address_type === "BILLING");
                setShippingAddress(allShipping);
                setBillingAddress(allBillinging);
            }
        } catch (error: any) {
            console.log(error?.message)
        }
    };

    useEffect(() => {
        getUserAddress();
    }, []);



    //address form for both billing and shipping address
    //address modal configuration
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [addressForm, setAddressForm] = useState({
        address1: "",
        first_name: "",
        last_name: "",
        mobile_no: "",
        city: "",
        state: "",
        landmark: "",
        pincode: "",
        // isDefault: false,
        type: "home"
    });
    const [isDefault, setIsDefault] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState<any>(null);
    const [type, setType] = useState("SHIPPING");
    const [selectedType, setSelectedType] = useState("home");
    const [isSetForBillingAddress, setIsSetForBillingAddress] = useState(false);
    const [errors, setErrors] = useState({
        address1: "",
        first_name: "",
        last_name: "",
        mobile_no: "",
        city: "",
        state: "",
        landmark: "",
        pincode: "",
        type: ""
    })

    const addressType1 = [
        {
            label: "Home",
            value: "home"
        },
        {
            label: "Work",
            value: "work"
        },
        {
            label: "Other",
            value: "other"
        }
    ];

    const addressType2 = [
        {
            label: "Billing",
            value: "BILLING"
        },
        {
            label: "Shipping",
            value: "SHIPPING"
        }
    ];

    const [isPincode, setisPincode] = useState(false);
    const getPincodeDetails = async (value: string) => {
        try {
            setisPincode(true);
            const response = await axios.get(`https://api.postalpincode.in/pincode/${value}`);
            const data = response?.data?.[0];

            if (response.status === 200 && data.Status === "Success" && data.PostOffice?.length) {
                const fetchedDistrict = data.PostOffice[0].District;
                const fetchedState = data.PostOffice[0].State;
                setAddressForm((prev: any) => ({
                    ...prev,
                    city: fetchedDistrict,
                    state: fetchedState,
                }));

                setErrors((prev) => ({ ...prev, pincode: "", city: "", state: "" }));
            } else {
                setAddressForm((prev: any) => ({
                    ...prev,
                    city: "",
                    state: "",
                }));

                setErrors((prev) => ({
                    ...prev,
                    pincode: "Enter a valid pincode.",
                }));
            }
        } catch (err) {
            setErrors((prev) => ({
                ...prev,
                pincode: "Failed to fetch pincode details.",
            }));
        } finally {
            setisPincode(false);
        }
    };

    const addressOnChangeHandler = (e: any) => {
        const name = e.target.name;
        const value = e.target.value;

        setAddressForm(prev => {
            const updated = { ...prev, [name]: value };

            if (name === "pincode") {
                if (value === "") {
                    // clear city & state when pincode is empty
                    updated.city = "";
                    updated.state = "";
                } else if (/^\d{6}$/.test(value)) {
                    getPincodeDetails(value);
                }
            }

            return updated;
        });
    };

    const handleTypeChange = (value: string) => {
        setSelectedType(value);
        setAddressForm(prev => ({ ...prev, type: value }));
    };

    const openModal = (data?: any) => {
        console.log(data, "addressData")
        setIsAddressModalOpen(true);
        if (data?.id) {
            setSelectedAddress(data);
            setSelectedType(data?.metadata?.type);
            setAddressForm(data?.metadata);
            setIsDefault(data?.isDefault);
        } else {
            setAddressForm({
                address1: "",
                first_name: "",
                last_name: "",
                mobile_no: "",
                city: "",
                state: "",
                landmark: "",
                pincode: "",
                // isDefault: false,
                type: "home"
            });
            setIsDefault(false);
            setSelectedAddress(null);
            setIsSetForBillingAddress(false);
        }
    };

    const closeAddressModal = () => {
        setIsAddressModalOpen(false);
        setAddressForm({
            address1: "",
            first_name: "",
            last_name: "",
            mobile_no: "",
            city: "",
            state: "",
            landmark: "",
            pincode: "",
            // isDefault: false,
            type: "home"
        });
        setSelectedAddress(null);
        setIsSetForBillingAddress(false);
    }


    const updateAddress = async (id: string, payload: any) => {
        try {
            const res = await patch(`/customer/address/${id}`, payload);
            if (res?.data?.success) {
                _SUCCESS("Address updated successfully");
                getUserAddress();
                closeAddressModal();
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
            } else {
                _ERROR(error?.response?.data?.message || "Address update failed");
            }
        }
    };

    const addAddress = async (payload: any) => {
        try {
            const res = await post(`/customer/address`, payload);
            if (res?.data?.success) {
                _SUCCESS("Address added successfully");
                getUserAddress();
                closeAddressModal();
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
            } else {
                _ERROR(error?.response?.data?.message || "Address add failed");
            }
        }
    }


    const submitHandler = async (e: any) => {
        if (addressForm?.first_name === "") {
            setErrors(prev => ({ ...prev, first_name: "Frist Name is required" }));
            return;
        }
        if (addressForm?.last_name === "") {
            setErrors(prev => ({ ...prev, last_name: "Last Name is required" }));
            return;
        }
        if (addressForm?.mobile_no === "") {
            setErrors(prev => ({ ...prev, mobile_no: "Mobile Number is required" }));
            return;
        }
        if (addressForm?.pincode === "") {
            setErrors(prev => ({ ...prev, pincode: "Pincode is required" }));
            return;
        }
        if (addressForm?.city === "") {
            setErrors(prev => ({ ...prev, city: "City is required" }));
            return;
        }
        if (addressForm?.state === "") {
            setErrors(prev => ({ ...prev, state: "State is required" }));
            return;
        }
        if (addressForm?.type === "") {
            setErrors(prev => ({ ...prev, type: "Type is required" }));
            return;
        }
        if (addressForm?.address1 === "") {
            setErrors(prev => ({ ...prev, address1: "Address is required" }));
            return;
        }

        const payload = {
            metadata: addressForm,
            default: isDefault,
        };

        console.log({ ...payload, address_type: type, isSetForBillingAddress }, "addressFormpayload");
        // return

        if (selectedAddress?.id) {
            // await updateAddress(selectedAddress?.id, payload);   
            if (isSetForBillingAddress) {
                await updateAddress(selectedAddress?.id, payload);
                await addAddress({ ...payload, address_type: "BILLING" });
            } else {
                await updateAddress(selectedAddress?.id, payload);
            }
        } else {
            if (isSetForBillingAddress) {
                await addAddress({ ...payload, address_type: type });
                await addAddress({ ...payload, address_type: "BILLING" });
            } else {
                await addAddress({ ...payload, address_type: type });
            }
        }

    }


    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const openDeleteModal = (data: any) => {
        setSelectedAddress(data);
        setIsDeleteModalOpen(true);
    };

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setSelectedAddress(null);
    };

    const deleteAddress = async () => {
        try {
            const res = await del(`/customer/address/${selectedAddress?.id}`);
            if (res?.data?.success) {
                _SUCCESS("Address deleted successfully");
                getUserAddress();
                closeDeleteModal();
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
            } else {
                _ERROR(error?.response?.data?.message || "Address delete failed");
            }
        }
    }


    return (
        <ClientLayout>

            <div className='!px-1 !mt-4'>
                <div className='flex justify-between items-center'>
                    <p className="heading">My Address</p>
                    {tab === "SHIPPING" && <button className="common_btn2" onClick={openModal}><Plus /> Add Address</button>}
                </div>

                <div className='w-full !mt-5 common_bg_color !p-4 rounded-lg flex gap-5 flex-col lg:flex-row'>


                    <div className='w-[100%] lg:w-[20%] flex lg:flex-col gap-2'>
                        <button className={`cursor-pointer common_border ${tab === "SHIPPING" ? "bg-[var(--sk-primary-color)] text-white transition-all" : "card_bg"} !px-[20px] w-full  text-center !py-2 rounded-lg lg:!mb-2 `} onClick={() => setTab("SHIPPING")}>
                            <span>Shipping Address</span>
                        </button>
                        <div className={`cursor-pointer common_border ${tab === "BILLING" ? "bg-[var(--sk-primary-color)] text-white transition-all" : "card_bg"} !px-[20px] w-full  text-center !py-2 rounded-lg lg:!mb-2 `} onClick={() => setTab("BILLING")}>
                            <span>Billing Address</span>
                        </div>
                    </div>


                    <div className='   rounded-lg  w-[100%] lg:w-[80%]'>
                        {/* <p className="text-lg font-semibold capitalize">
                            {tab.toLowerCase()} Address
                        </p> */}
                        {/* address card */}
                        {tab === "SHIPPING" &&
                            shippingAddress?.length > 0 ? shippingAddress?.map((address: any, index: any) => (
                                <div className='card_bg rounded-lg !mb-2' key={index}>
                                    <AddressCard
                                        id={address.id}
                                        address_type={address.address_type}
                                        metadata={{
                                            address1: address?.metadata?.address1,
                                            first_name: address?.metadata?.first_name,
                                            last_name: address?.metadata?.last_name,
                                            mobile_no: address?.metadata?.mobile_no,
                                            city: address?.metadata?.city,
                                            state: address?.metadata?.state,
                                            landmark: "",
                                            pincode: address?.metadata?.pincode,
                                            type: address?.metadata?.type,
                                        }}
                                        isDefault={address.default}
                                        onEdit={openModal}
                                        onDelete={openDeleteModal}
                                        onSetDefault={(id) => console.log("Set Default", id)}

                                    />
                                </div>
                            )) :
                            tab === "SHIPPING" && <div className=' max-w-[300px] flex flex-col items-centert justify-center !mx-auto'>
                                <Image src={noAddressFoundImage} alt='no address' className='w-full h-full' />
                                <p className='!mx-auto !font-bold text-[25px]'>No billing address found</p>
                            </div>
                        }
                        {tab === "BILLING" &&
                            billingAddress?.length > 0 ? billingAddress?.map((address: any, index: any) => (
                                <div className=' card_bg rounded-lg !mb-2' key={index}>
                                    <AddressCard
                                        id={address.id}
                                        address_type={address.address_type}
                                        metadata={{
                                            address1: address?.metadata?.address1,
                                            first_name: address?.metadata?.first_name,
                                            last_name: address?.metadata?.last_name,
                                            mobile_no: address?.metadata?.mobile_no,
                                            city: address?.metadata?.city,
                                            state: address?.metadata?.state,
                                            landmark: "",
                                            pincode: address?.metadata?.pincode,
                                            type: address?.metadata?.type,
                                        }}
                                        isDefault={address.default}
                                        onEdit={openModal}
                                        onDelete={openDeleteModal}
                                        onSetDefault={(id) => console.log("Set Default", id)}

                                    />
                                </div>
                            )) :
                            tab === "BILLING" && <div className=' max-w-[300px] flex-col flex items-centert justify-center !mx-auto'>
                                <Image src={noAddressFoundImage} alt='no address' className='w-full h-full' />
                                <p className='!mx-auto !font-bold'>No billing address found</p>
                            </div>
                        }
                    </div>
                </div>


                <CommonModal open={isAddressModalOpen} onClose={closeAddressModal} title={selectedAddress === null ? "Add Address" : "Edit Address"} className='!w-[95%] md:!w-[80%] lg:!max-w-[550px] !max-h-[80vh] !overflow-y-scroll'>
                    <div className='form_wrap'>
                        {/* {selectedAddress === null &&
                            <div className='!mb-5'>
                                <CommonSelect
                                    name='type'
                                    label='Type'
                                    value={type}
                                    onChange={(e: any) => setType(e.target.value)}
                                    options={addressType2}
                                    error={errors.type !== ""}
                                    errorMessage={errors.type}
                                    requiredField
                                />
                            </div>
                        } */}
                        <div className="wraper !mb-0 md:!mb-[20px]">
                            <CommonInput
                                name='first_name'
                                label='First Name'
                                value={addressForm.first_name}
                                onChange={addressOnChangeHandler}
                                type="text"
                                error={errors.first_name !== ""}
                                errorMessage={errors.first_name}
                                requiredField
                            />
                            <CommonInput
                                name='last_name'
                                label='Last Name'
                                value={addressForm.last_name}
                                onChange={addressOnChangeHandler}
                                type="text"
                                error={errors.last_name !== ""}
                                errorMessage={errors.last_name}
                                requiredField
                            />
                        </div>
                        <div className='!mb-4'>
                            <CommonInput
                                name='mobile_no'
                                label='Mobile Number'
                                value={addressForm.mobile_no}
                                onChange={addressOnChangeHandler}
                                type="text"
                                error={errors.mobile_no !== ""}
                                errorMessage={errors.mobile_no}
                                onKeyDown={(e) => checkNumber(e, addressForm.mobile_no, 10)}
                                requiredField
                            />
                        </div>
                        <div className='!mb-4'>
                            <CommonInput
                                name='address1'
                                label='Address (Flat no, Building name, Street name)'
                                value={addressForm.address1}
                                onChange={addressOnChangeHandler}
                                type="text"
                                error={errors.address1 !== ""}
                                errorMessage={errors.address1}
                                onKeyDown={(e) => checkNumber(e, addressForm.mobile_no, 10)}
                                requiredField
                            />
                        </div>
                        <div className="wraper !mb-0 md:!mb-[20px]">
                            <CommonInput
                                name='pincode'
                                label='Pincode'
                                value={addressForm.pincode}
                                onChange={addressOnChangeHandler}
                                type="text"
                                error={errors.pincode !== ""}
                                errorMessage={errors.pincode}
                                onKeyDown={(e) => checkNumber(e, addressForm.pincode, 6)}
                                requiredField
                            />
                            <div className="box">
                                <CommonInput
                                    name='city'
                                    label='City'
                                    value={addressForm.city}
                                    onChange={addressOnChangeHandler}
                                    type="text"
                                    error={errors.city !== ""}
                                    errorMessage={errors.city}
                                    requiredField
                                />
                                {isPincode && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                                    <CommonLoader />
                                </div>}
                            </div>
                        </div>
                        <div className="wraper !mb-0 md:!mb-[20px]">
                            <div className="box">
                                <CommonInput
                                    name='state'
                                    label='State'
                                    value={addressForm.state}
                                    onChange={addressOnChangeHandler}
                                    type="text"
                                    error={errors.state !== ""}
                                    errorMessage={errors.state}
                                    requiredField
                                />
                                {isPincode && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                                    <CommonLoader />
                                </div>}
                            </div>
                            <CommonInput
                                name='landmark'
                                label='Landmark'
                                value={addressForm.landmark}
                                onChange={addressOnChangeHandler}
                                type="text"
                                error={errors.landmark !== ""}
                                errorMessage={errors.landmark}
                            />
                        </div>
                        <div>
                            <span className=''>Address Type</span>
                            <div className="flex gap-2 items-center !my-0 !mb-0">
                                {addressType1.map((item, index) => {
                                    const isActive = selectedType === item.value;
                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => handleTypeChange(item.value)}
                                            className={` flex gap-[5px] !py-[4px] !px-[12px] items-center rounded-full cursor-pointer ${isActive ? "border border-[var(--sk-secondary-color)] bg-[var(--sk-secondary-color)] text-white" : "border border-[var(--sk-secondary-color)] text-[var(--sk-secondary-color)]"}`}
                                        >
                                            {item.value === "home" ? (
                                                <HomeIcon className="h-[15px] w-[15px]" />
                                            ) : item.value === "work" ? (
                                                <Building className="h-[15px] w-[15px]" />
                                            ) : (
                                                <MapPin className="h-[15px] w-[15px]" />
                                            )}
                                            <span className='text-[12px] !mt-[1px]'>{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        {/* <div className="wraper">
                            <CommonInput
                                name='mobile_no'
                                label='Mobile Number'
                                value={addressForm.mobile_no}
                                onChange={addressOnChangeHandler}
                                type="text"
                                error={errors.mobile_no !== ""}
                                errorMessage={errors.mobile_no}
                                onKeyDown={(e) => checkNumber(e, addressForm.mobile_no, 10)}
                                requiredField
                            />
                            <CommonSelect
                                name='address_type'
                                label='Address Type'
                                value={addressForm.type}
                                onChange={addressOnChangeHandler}
                                options={addressType1}
                                error={errors.type !== ""}
                                errorMessage={errors.type}
                                requiredField
                            />
                        </div> */}


                        <div className='flex flex-col gap-2 !mt-4'>
                            {tab === "SHIPPING" &&
                                <div className="!px-1">
                                    <label className="flex items-center gap-2 cursor-pointer relative">
                                        <input
                                            type="checkbox"
                                            name="isDefault"
                                            checked={isDefault}
                                            onChange={(e) => setIsDefault(e.target.checked)}
                                            className="peer w-5 h-5 appearance-none rounded-full border-2 cursor-pointer border-[var(--sk-secondary-color)] checked:bg-[var(--sk-secondary-color)] flex items-center justify-center"
                                        />
                                        <svg
                                            className="absolute left-[4px] w-3 h-3 text-white pointer-events-none hidden peer-checked:block"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>

                                        <span className="text-sm">{`Mark as default address`}</span>
                                    </label>
                                </div>
                            }


                            {/* {
                            !selectedAddress?.id && */}
                            <>
                                <div className="!px-1">
                                    <label className="flex items-center gap-2 cursor-pointer relative">
                                        <input
                                            type="checkbox"
                                            name="isDefault"
                                            checked={isSetForBillingAddress}
                                            onChange={(e) => setIsSetForBillingAddress(e.target.checked)}
                                            className="peer w-5 h-5 appearance-none rounded-full border-2 cursor-pointer border-[var(--sk-secondary-color)] checked:bg-[var(--sk-secondary-color)] flex items-center justify-center"
                                        />
                                        <svg
                                            className="absolute left-[4px] w-3 h-3 text-white pointer-events-none hidden peer-checked:block"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="3"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>

                                        <span className="text-sm">{`Also set as billing address`}</span>
                                    </label>
                                </div>
                            </>
                        </div>
                        {/* } */}




                        <div className='w-full flex justify-end items-center gap-2'>
                            <button className="common_btn2_active" onClick={closeAddressModal}>Cancel</button>
                            <button className="common_btn2 !py-[2px]" onClick={submitHandler}>Submit</button>
                        </div>
                    </div>
                </CommonModal>

                <CommonModal
                    open={isDeleteModalOpen}
                    onClose={closeDeleteModal}
                    title="Delete Address"
                    className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
                >
                    <div className="flex flex-col gap-4">
                        <p>Are you sure you want to delete this address?</p>
                        <div className="flex justify-end gap-2">
                            <button
                                className="common_btn2_active"
                                onClick={closeDeleteModal}
                            >
                                Cancel
                            </button>
                            <button
                                className="common_btn2 !py-[2px]"
                                onClick={deleteAddress}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </CommonModal>

            </div>

        </ClientLayout>
    )
}

export default UserAddress




const AddressCard: React.FC<AddressCardProps> = ({
    id,
    address_type,
    metadata,
    isDefault,
    onEdit,
    onDelete,
    onSetDefault,
}) => {
    const { address1, first_name, last_name, mobile_no, city, state, landmark, pincode, type } =
        metadata;

    return (
        <div className="w-full rounded-lg common_border card_bg !p-4 shadow-md hover:shadow-lg transition">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <CircleUser className="h-[15px] w-[15px]" size={20} />
                    <span className="font-bold common_text_color capitalize">{first_name + " " + last_name}</span>
                </div>
                {isDefault && (
                    <span className="flex items-center text-xs bg-yellow-200 text-yellow-800 !px-2 !py-1 rounded-full">
                        <Star size={14} className="mr-1 fill-yellow-500 text-yellow-500" />
                        Default
                    </span>
                )}
            </div>

            {/* Address details */}
            <div className="!mt-3 text-sm !space-y-1 ">
                <div className="flex items-center justify-start gap-2">
                    {type === "home" ? (
                        <Home className="h-[15px] w-[15px]" size={20} />
                    ) : (
                        <Briefcase className="h-[15px] w-[15px]" size={20} />
                    )}
                    <span className="">{address1}</span>
                </div>
                {landmark && landmark.trim() !== "" && <span>Landmark: {landmark}</span>}
                <div className='flex gap-1 items-center'>
                    <span className='flex gap-1 items-center'><Building2 className='h-[15px] w-[15px]' />{`${city},`}</span>
                    <span className='flex gap-1 items-center'><MapPinHouse className='h-[15px] w-[15px]' />{state}</span>
                    <span className='flex gap-1 items-center'><MapPin className='h-[15px] w-[15px]' />{pincode}</span>
                </div>
                <span className=" flex items-center justify-start gap-1"> <Smartphone className='h-[15px] w-[15px]' /> {mobile_no}</span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 !mt-4">
                <CustomTooltip content="Edit">
                    <button
                        onClick={() => onEdit?.({
                            id,
                            address_type,
                            metadata,
                            isDefault,
                        })}
                        className="flex items-center gap-1  text-sm rounded-lg text-[var(--sk-secondary-color)]  cursor-pointer"
                    >
                        <Edit size={16} />
                    </button>
                </CustomTooltip>
                {address_type !== "BILLING" &&
                    <CustomTooltip content="Delete">
                        <button
                            onClick={() => onDelete?.({
                                id,
                                address_type,
                                metadata,
                                isDefault,
                            })}
                            className="flex items-center gap-1  text-smrounded-lg text-red-600 cursor-pointer"
                        >
                            <Trash2 size={16} />
                        </button>
                    </CustomTooltip>

                }
                {/* {!isDefault && (
                    <button
                        onClick={() => onSetDefault?.(id)}
                        className="flex items-center gap-1 !px-3 !py-1.5 text-sm rounded-lg bg-yellow-500 text-white hover:bg-yellow-600"
                    >
                        <Star size={16} /> <span className='!mb-0'>Set Default</span>
                    </button>
                )} */}
            </div>
        </div>
    );
};