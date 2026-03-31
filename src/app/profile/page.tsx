
'use client';

import { useClientAuth } from '@/contexts/ClientAuthContext';
import React, { useState, useRef, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Save, Camera, Check, Delete, Trash, GalleryVertical, ImagePlus, Lock, UserCheck, EllipsisVertical, ArrowRightIcon, X } from 'lucide-react';
import Image from 'next/image';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import { get, patch, post } from '@/lib/api';
import { set } from 'date-fns';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';
import ClientLayout from '@/components/clientComponents/Layout/page';
import { useRouter } from 'next/navigation';
import { buildBlockedKeywordMessage, checkNumber, decryptData, encryptData, isValidAccountFormat, isValidGSTINFormat, isValidIFSC, isValidPAN } from '@/lib/common';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
import axios from 'axios';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';
import ImageUploader from '@/components/adminComponents/ImageUploader';

interface ProfileData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    profileImage: string;
}

const ProfilePage = () => {
    const { user, refreshUser, sellerDetails, sellerProfile } = useClientAuth();
    const router = useRouter();
    const { allBlockKeywords } = useBlockedKeywords();
    const [isifscresponse, setisifscresponse] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<any>({
        business_name: '', business_tag: '', bank_business_name: '', bank_name: '', account_number: '', branch_name: '',
        ifsc_code: '', GSTIN: "", PAN: ""
    });
    const [logo, setLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [logoError, setLogoError] = useState<string>("");
    const [profileData, setProfileData] = useState<any>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        country: '',
        postalCode: '',
        profileImage: '',
        profileImageFile: null
    });
    const [loading, setLoading] = useState(false);
    const [id_proof_preview, setid_proof_preview] = useState<string | null>(null);
    const [id_proof_File, setid_proof_File] = useState<File | null>(null);
    const [idProofError, setIdProofError] = useState<string>("");


    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const [isCropperOpen2, setIsCropperOpen2] = useState(false);
    const [currentImageToCrop2, setCurrentImageToCrop2] = useState<string>('');
    const [pendingFile2, setPendingFile2] = useState<File | null>(null);
    const [otpSend, setOTPSend] = useState<boolean>(false);
    const [otpVerified, setOTPVerified] = useState<boolean>(false);
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timeLeft, setTimeLeft] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [timerKey, setTimerKey] = useState(0);
    const [openTooltip, setOpenTooltip] = useState(false);
    const [openDataPolicy, setOpenDataPolicy] = useState(false);
    const [showPrivacyData, setShowPrivacyData] = useState(false)

    const [errors, setErrors] = useState<any>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        country: '',
        postalCode: ''
    });


    const getProfile = async () => {
        try {
            const res = await get(`/users/me`);
            if (res?.data?.success) {
                console.log(res?.data?.data, "profile data");
                setProfileData((prev: any) => {
                    return {
                        ...prev,
                        firstName: res?.data?.data?.first_name,
                        lastName: res?.data?.data?.last_name,
                        email: res?.data?.data?.email,
                        phone: res?.data?.data?.phone_no,
                        profileImage: res?.data?.data?.image,
                        role: res?.data?.data?.role?.title
                    }
                })
            }
        } catch (error: any) {

        }
    };

    useEffect(() => {
        getProfile();
    }, [])

    useEffect(() => {
        if (user?.role?.title === "seller") {
            sellerProfile();
        }
    }, [user]);

    useEffect(() => {
        setForm({
            business_name: sellerDetails?.sellerProfile?.business_name || '',
            business_tag: sellerDetails?.sellerProfile?.business_tag || '',
            bank_business_name: sellerDetails?.sellerProfile?.bank_business_name || '',
            bank_name: sellerDetails?.sellerProfile?.bank_name || '',
            account_number: sellerDetails?.sellerProfile?.account_number || '',
            branch_name: sellerDetails?.sellerProfile?.branch_name || '',
            ifsc_code: sellerDetails?.sellerProfile?.ifsc_code || '',
            logo: sellerDetails?.sellerProfile?.business_logo || '',
            id_proof: sellerDetails?.SellerKYC?.id_proof || '',
            GSTIN: sellerDetails?.SellerKYC?.GSTIN || '',
            PAN: sellerDetails?.SellerKYC?.PAN || '',
        });
        setid_proof_File(sellerDetails?.SellerKYC?.id_proof);
        setLogo(sellerDetails?.sellerProfile?.business_logo)
    }, [sellerDetails])
    console.log("sellerDetails", sellerDetails?.sellerProfile);

    const fetchBankDetails = async (ifsc_code: string) => {
        try {
            setisifscresponse(true);
            const res = await axios.get(`https://ifsc.razorpay.com/${ifsc_code}`);
            console.log(res, "ifsc_code_response");

            if (res?.status === 200) {
                setTimeout(() => {
                    setForm((prev: any) => ({
                        ...prev,
                        bank_name: res.data.BANK,
                        branch_name: res.data.BRANCH,
                    }));
                    setErrors((prev: any) => ({
                        ...prev,
                        ifsc_code: '',
                        branch_name: "",
                        bank_name: ""
                    }));

                    setisifscresponse(false);
                }, 2000);
            }
        } catch (error: any) {
            setForm((prev: any) => ({
                ...prev,
                bank_name: "",
                branch_name: "",
            }));
            setErrors((prev: any) => ({
                ...prev,
                ifsc_code: "Enter a valid IFSC CODE.",
            }));
            setisifscresponse(false);
        }
    };


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const finalValue = name === "ifsc_code" ? value.toUpperCase() : value;

        const trimmedInput = finalValue.trim().toLowerCase();
        const matchedKeywords = allBlockKeywords?.filter((keyword: string) =>
            trimmedInput.includes(keyword.toLowerCase())
        ) || [];

        if (matchedKeywords.length > 0) {
            const errorMsg = buildBlockedKeywordMessage(matchedKeywords);
            setErrors((prev: any) => ({ ...prev, [name]: errorMsg }));
        } else {
            if (errors[name as keyof typeof errors]) {
                setErrors((prev: any) => ({ ...prev, [name]: '' }));
            }
        }
        if (name === "ifsc_code") {
            if (finalValue === "") {
                setForm((f: any) => ({ ...f, bank_name: "", branch_name: "" }));
            } else if (isValidIFSC(finalValue)) {
                fetchBankDetails(finalValue);
            }
        }

        setForm((f: any) => ({ ...f, [name]: finalValue }));
    };

    const businessLogoChangeHandler = (file: File, preview: any) => {
        setLogoError("");

        if (!file) {
            setLogo(null);
            setLogoPreview(null);
            return;
        }

        if (!file.type.startsWith('image/')) {
            setLogoError("Please upload a valid image file.");
            return;
        }

        if (file.size > 1 * 1024 * 1024) {
            setLogoError("File size must be less than 1 MB.");
            return;
        }

        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setCurrentImageToCrop2(result);
                setPendingFile2(file);
                setIsCropperOpen2(true);
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        if (form.id_proof && typeof form.id_proof === 'string') {
            setid_proof_preview(form.id_proof);
        }
        if (form.logo && typeof form.logo === 'string') {
            setLogoPreview(form.logo);
        }
    }, [form.id_proof, form.logo]);


    const validateStep = () => {
        let valid = true;
        const newErrors: Record<string, string> = {};

        const requiredFields: (any)[] = [
            'business_name', 'business_tag', 'bank_name', 'account_number',
            'branch_name', 'ifsc_code', 'GSTIN', 'PAN'
        ];

        for (const field of requiredFields) {
            const value = form[field];

            if (!value || value.trim?.() === '') {
                newErrors[field] = 'This field is required.';
                valid = false;
            } else {
                if (field === 'account_number' && !isValidAccountFormat(value)) {
                    newErrors[field] = 'Enter a valid account number';
                    valid = false;
                }

                // if (field === 'GSTIN' && !isValidGSTINFormat(value)) {
                //     newErrors[field] = 'Enter a valid GST number';
                //     valid = false;
                // }

                if (field === 'ifsc_code' && !isValidIFSC(value)) {
                    newErrors[field] = 'Enter a valid IFSC Code';
                    valid = false;
                }

                // if (field === 'PAN' && !isValidPAN(value)) {
                //     newErrors[field] = 'Enter a valid PAN number';
                //     valid = false;
                // }
                // if (!id_proof_File || id_proof_File === null) {
                //     setIdProofError('Please provide an image of your PAN card.');
                //     valid = false
                // }
                if (!logo || logo === null) {
                    setLogoError('We kindly ask you to submit your business logo.');
                    valid = false
                }
            }
        }
        setErrors(newErrors);
        return valid;
    };

    const handleSubmit = async () => {
        if (!validateStep() && !otpVerified) return;
        setLoading(true);
        try {
            const profileFields: (keyof typeof form)[] = [
                'business_name', 'business_tag', 'bank_business_name', 'bank_name', 'account_number',
                'branch_name', 'ifsc_code', 'GSTIN', 'PAN'
            ];

            const fd = new FormData();
            profileFields.forEach((key: any) => {
                if (form[key]) fd.append(key, form[key]);
            });
            if (id_proof_File) {
                fd.append('id_proof', id_proof_File);
            }
            if (logo) {
                fd.append('logo', logo);
            }
            const update = await patch(`/seller/profile`, fd);
            if (update) {
                refreshUser();
                sellerProfile()
                handleClose()
                _SUCCESS('Account details updated successfully.');
            }
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Error creating seller profile.');
        } finally {
            setLoading(false);
        }
    };

    const sendOTP = async () => {
        try {
            if (!validateStep()) return;
            const paylaod = { "credential": user?.email, "is_email": true }
            const send = await post("/otp/send", paylaod)
            setOTPSend(true)
            _SUCCESS(`Verify the OTP sent to ${user?.email}.`)
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || `Error sending OTP to ${user?.email}.`);
        }
    }

    const handleClose = () => {
        setShowOtpModal(false)
        setOTPSend(false);
        setOTPVerified(false);
        setOtp(['', '', '', '', '', '']);
        setTimeLeft(60);
    }

    const VerifyOtp = async () => {
        try {
            if (!validateStep()) return;
            if (otp.some((digit) => digit === '')) {
                setErrors((prev: any) => ({ ...prev, otp: 'Please enter the complete OTP' }));
                return;
            }
            const otpNumber = parseInt(otp.join('') || "0");
            const paylaod = { "credential": user?.email, "otp": otpNumber }
            const verify = await post("/otp/verify", paylaod)
            setOTPVerified(verify?.data?.success)
            if (verify?.data?.success) {
                handleSubmit()
            }
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Error verifying seller account.');
        }
    }

    const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        setErrors((prev: any) => ({ ...prev, otp: '' }));
        const value = e.target.value;

        if (value.length > 1) {
            const digits = value.replace(/\D/g, '').split('').slice(0, 6); // allow only numbers, max 6
            const newOtp = [...otp];

            digits.forEach((digit, i) => {
                if (index + i < otp.length) {
                    newOtp[index + i] = digit;
                }
            });

            setOtp(newOtp);

            const nextInput = document.getElementById(`otp-input-${Math.min(index + digits.length, otp.length - 1)}`);
            if (nextInput) nextInput.focus();
            return;
        }

        if (/^\d$/.test(value) || value === '') {
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            if (value && index < otp.length - 1) {
                const nextInput = document.getElementById(`otp-input-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace') {
            if (otp[index]) {
                const newOtp = [...otp];
                newOtp[index] = '';
                setOtp(newOtp);
            } else if (index > 0) {
                const prevInput = document.getElementById(`otp-input-${index - 1}`);
                if (prevInput) prevInput.focus();

                const newOtp = [...otp];
                newOtp[index - 1] = '';
                setOtp(newOtp);
            }
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, index: number) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").trim();

        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        for (let i = 0; i < pastedData.length && index + i < otp.length; i++) {
            newOtp[index + i] = pastedData[i];
        }
        setOtp(newOtp);

        // Move focus to the next empty box
        const nextIndex = index + pastedData.length;
        if (nextIndex < otp.length) {
            const nextInput = document.getElementById(`otp-input-${nextIndex}`);
            if (nextInput) nextInput.focus();
        }
    };

    // useEffect(() => {
    //     let timer: any;
    //     setTimeLeft(60);
    //     setCanResend(false);
    //     timer = setInterval(() => {
    //         setTimeLeft((prev) => {
    //             if (prev <= 1) {
    //                 clearInterval(timer);
    //                 setCanResend(true);
    //                 return 0;
    //             }
    //             return prev - 1;
    //         });
    //     }, 1000);

    //     return () => clearInterval(timer);
    // }, []);

    useEffect(() => {
        if (!otpSend) return;
        setTimeLeft(60);
        setCanResend(false);

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    setCanResend(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [otpSend, timerKey]);

    const handleInputChange = (field: keyof ProfileData, value: string) => {

        if (field === 'phone') {
            value = value.replace(/\D/g, '');
            if (value.length > 10) value = value.slice(0, 10);
        }

        setProfileData((prev: any) => ({
            ...prev,
            [field]: value
        }));

        validateField(field, value);
    };

    const validateField = (field: keyof ProfileData, value: string) => {
        let error = '';

        if (field === 'phone') {
            if (!/^\d{10}$/.test(value)) {
                setErrors((prev: any) => ({ ...prev, phone: 'Phone number must be 10 digits.' }));
            }
        }

        if (field === 'postalCode') {
            if (!/^\d{6}$/.test(value)) {
                error = 'Postal code must be 6 digits.';
            }
        }

        setErrors((prev: any) => ({
            ...prev,
            [field]: error
        }));
    };

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) return;

        // Reset the input so the same file can be uploaded again later
        event.target.value = "";

        // setProfileData((prev: any) => {
        //     return {
        //         ...prev,
        //         profileImageFile: file
        //     }
        // })
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setCurrentImageToCrop(result);
                setPendingFile(file);
                setIsCropperOpen(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleSave = async () => {
        if (profileData.firstName === "") {
            setErrors((prev: any) => ({ ...prev, firstName: 'First name is required.' }));
            return;
        }
        if (profileData?.lastName === "") {
            setErrors((prev: any) => ({ ...prev, lastName: 'Last name is required.' }));
            return;
        }

        if (profileData?.phone === "") {
            setErrors((prev: any) => ({ ...prev, phone: 'Phone number is required.' }));
            return;
        }

        const profileFormData = new FormData();
        profileFormData.append('first_name', profileData.firstName);
        profileFormData.append('last_name', profileData.lastName);
        profileFormData.append('phone_no', profileData.phone);

        if (profileData.profileImage) {
            profileFormData.append('image', profileData.profileImageFile);
        }

        try {
            const res = await patch(`/users/profile`, profileFormData, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res?.data?.success) {
                refreshUser();
                _SUCCESS(`Profile updated successfully`);
            }
        } catch (error: any) {
            console.log(error);
            _ERROR(error?.response?.data?.message);
        }

    };

    const handleResetPassword = () => {
        if (!user?.email) return;
        const email = encryptData(`${(user?.email)}`)
        router.push(`/forgot-password?email=${email}`);
    };


    const getInitials = () => {
        return `${profileData.firstName[0] || 'U'}${profileData.lastName[0] || 'U'}`;
    };


    const handleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile) return;

        const croppedFile = new File([croppedImageBlob], pendingFile.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });
        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;

            setProfileData((prev: any) => ({
                ...prev,
                profileImage: previewUrl,
                profileImageFile: croppedFile
            }))
        };
        reader.readAsDataURL(croppedFile);

        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };

    const handleCropComplete2 = (croppedImageBlob: Blob) => {
        if (!pendingFile2) return;

        const croppedFile = new File([croppedImageBlob], pendingFile2.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });

        // const newGalleryImages = [...galleryImages, croppedFile];

        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            setLogo(croppedFile);
            setLogoPreview(previewUrl);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };

    const handleCropperClose = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };

    const handleCropperClose2 = () => {
        setIsCropperOpen2(false);
        setCurrentImageToCrop2('');
        setPendingFile2(null);
    };


    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const handleOpenDeleteModal = () => {
        setIsDeleteModalOpen(true);
    };
    const handleCloseDeleteModal = () => {
        setIsDeleteModalOpen(false);
    };

    const handleDeleteImage = async () => {
        try {
            const profileformData = new FormData();
            profileformData.append('delete', "true");
            const res = await patch(`/users/profile`, profileformData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            if (res?.data?.success) {
                _SUCCESS("Image deleted successfully");
                refreshUser();
                handleCloseDeleteModal();
                setProfileData((prev: any) => ({
                    ...prev,
                    profileImage: null,
                    profileImageFile: null
                }))
            }
        } catch (error: any) {
            console.error('Error deleting image:', error);

        }
    }


    return (
        <ClientLayout>
            <div className="rounded-lg common_bg_color !mt-4">
                <div className="container !mx-auto !p-4">
                    <div className=" !mb-8">
                        <span className="heading font-bold !mb-2">My Profile
                            <div className="relative h-6 w-6 rounded-full !ml-auto flex items-center justify-center cursor-pointer">
                                {!showPrivacyData ? (
                                    <div
                                        onClick={() => {
                                            setOpenTooltip(!openTooltip);
                                            setOpenDataPolicy(false);
                                        }}
                                        className="flex items-center justify-center"
                                    >
                                        {openTooltip ? (
                                            <X className="text-[#494949] rounded-[10px] transition-transform duration-300 ease-in-out" />
                                        ) : (
                                            <EllipsisVertical className="text-[#494949] rounded-[10px] transition-transform duration-300 ease-in-out" />
                                        )}
                                    </div>
                                ) : (
                                    <div
                                        onClick={() => setShowPrivacyData(false)}
                                        className="flex items-center justify-center"
                                    ></div>
                                )}

                                <div
                                    className={`
                                        absolute right-0 top-full !mt-2 w-[220px] sm:w-[250px] bg-white shadow-md 
                                        rounded-lg !py-2 transition-all duration-300 ease-in-out z-50
                                        ${openTooltip ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}
                                        `}>
                                    <div
                                        onClick={() => setOpenDataPolicy(!openDataPolicy)}
                                        className={`!px-4 !py-2 font-semibold text-[#444] flex justify-between items-center cursor-pointer rounded-md ${openDataPolicy ? 'bg-gray-100' : ''
                                            }`}
                                    >
                                        <span>Privacy & Data</span>
                                    </div>
                                    <div
                                        onClick={() => {
                                            setOpenDataPolicy(false);
                                            setOpenTooltip(false);
                                            router.push("/account-policy")
                                        }}
                                        className={`
                                            flex items-center gap-2 !px-5 !py-2 text-sm font-semibold text-gray-600 bg-gray-50 rounded-md !mt-1 cursor-pointer transition-all duration-300
                                            ${openDataPolicy ? 'opacity-100 max-h-20' : 'opacity-0 max-h-0 overflow-hidden'}
                                            `}>
                                        <ArrowRightIcon className="w-5 h-5" /> Account Data Policy
                                    </div>
                                </div>
                            </div>
                        </span>
                        <span className="">Update your personal information and preferences</span>
                    </div>

                    <div className="common_bg_color overflow-hidden rounded-lg common_border !mb-4 ">
                        <div className="!px-6 !py-4 common_bg_color">
                            <span className=" font-bold common_text_color flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Personal Information
                            </span>
                        </div>

                        <div className="lg:!px-6 ">
                            <div className="flex flex-col items-center lg:items-start md:flex-row gap-6 !mb-4">
                                <div className="flex-shrink-0 !mx-auto gap-3 flex flex-col items-center justify-center relative">
                                    <div className="relative group ">
                                        <div
                                            className="w-32 h-32 rounded-full overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 shadow-lg"
                                            onClick={handleImageClick}
                                        >
                                            {profileData.profileImage !== "" && profileData.profileImage !== null && profileData.profileImage !== undefined ? (
                                                <Image
                                                    src={profileData.profileImage}
                                                    alt="Profile"
                                                    className="w-full h-full object-cover"
                                                    height={300}
                                                    width={300}
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-[var(--sk-secondary-color)] flex items-center justify-center text-white text-3xl font-bold">
                                                    {getInitials()}
                                                </div>
                                            )}
                                        </div>
                                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                            onClick={handleImageClick}>
                                            <ImagePlus className="h-8 w-8 text-white" />
                                        </div>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />
                                    </div>
                                    <div className="!mx-auto absolute bottom-[2px] right-[5px] z-[9]  ">
                                        {
                                            profileData.profileImage !== "" && profileData.profileImage !== null && profileData.profileImage !== undefined ? (
                                                <div>
                                                    <CustomTooltip content='Delete Image'>
                                                        <button className='  common_bg_color  !p-1  flex justify-center items-center rounded-full shadow-md cursor-pointer'
                                                            onClick={() => handleOpenDeleteModal()}
                                                        >
                                                            <Trash className="text-red-500 h-5 w-5" />
                                                        </button>
                                                    </CustomTooltip>
                                                </div>
                                            ) : (
                                                ""
                                            )
                                        }
                                    </div>
                                </div>

                                <div className="flex-1 lg:!ml-7 !mx-3">
                                    <div className="form_wrap !mb-0">
                                        <div className='wraper !mb-0 lg:!mb-[20px]'>
                                            <CommonInput
                                                label='First Name'
                                                value={profileData.firstName}
                                                name='firstName'
                                                onChange={(e) => handleInputChange('firstName', e.target.value)}
                                                type="text"
                                                requiredField
                                            />

                                            <CommonInput
                                                label='Last Name'
                                                value={profileData.lastName}
                                                name='lastName'
                                                onChange={(e) => handleInputChange('lastName', e.target.value)}
                                                type="text"
                                                requiredField
                                            />
                                        </div>
                                        <div className='wraper !mb-0 lg:!mb-[20px]'>
                                            <CommonInput
                                                label='Email'
                                                value={profileData.email}
                                                name='email'
                                                // onChange={(e) => handleInputChange('email', e.target.value)}
                                                type="text"
                                            />
                                            <CommonInput
                                                label='Pnone'
                                                value={profileData.phone}
                                                name='phone'
                                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                                type="text"
                                                requiredField
                                            />
                                        </div>
                                        <div className="flex justify-center lg:justify-end !mt-3 lg:!mt-4 gap-3">
                                            <button
                                                onClick={handleResetPassword}
                                                className="!px-5 !py-2 bg-[var(--sk-primary-color)] text-white rounded-lg transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                                            >
                                                <Lock className="h-4 w-4" />
                                                Reset Password
                                            </button>
                                            <button
                                                onClick={handleSave}
                                                className="!px-5 !py-2 bg-[var(--sk-primary-color)] text-white rounded-lg transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                                            >
                                                <Save className="h-4 w-4" />
                                                Save Profile
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {
                        profileData?.role === "seller" &&
                        <div className="common_bg_color overflow-hidden rounded-lg common_border !mb-4 ">
                            <div className="!px-6 !py-4 common_bg_color">
                                <span className=" font-bold common_text_color flex items-center gap-2">
                                    <UserCheck className="h-5 w-5" />
                                    Account Details
                                </span>
                            </div>
                            <div className="lg:!px-6 ">
                                <div className="flex flex-col items-center lg:items-start md:flex-row gap-6 !mb-4">
                                    <div className="flex-1 lg:!ml-7">
                                        <div className="form_wrap !mb-0">
                                            <div className='wraper !mb-0 lg:!mb-[20px]'>
                                                <CommonInput
                                                    name="business_name"
                                                    label="Business Name"
                                                    type='text'
                                                    onChange={handleChange}
                                                    value={form.business_name}
                                                    error={errors.business_name}
                                                    errorMessage={errors.business_name}
                                                    requiredField
                                                />
                                                <CommonInput
                                                    name="business_tag"
                                                    label="Business Tag"
                                                    type='text'
                                                    onChange={handleChange}
                                                    value={form.business_tag}
                                                    error={errors.business_tag}
                                                    errorMessage={errors.business_tag}
                                                    requiredField
                                                />
                                            </div>

                                            <div className='wraper !mb-0 lg:!mb-[20px]'>
                                                <CommonInput
                                                    name="account_number"
                                                    label="Account Number"
                                                    type='text'
                                                    onChange={handleChange}
                                                    onKeyDown={(e) => checkNumber(e, form.account_number, 18)}
                                                    value={form.account_number}
                                                    error={errors.account_number}
                                                    errorMessage={errors.account_number}
                                                    requiredField
                                                />
                                                <CommonInput
                                                    name="ifsc_code"
                                                    label="IFSC Code"
                                                    type='text'
                                                    onChange={handleChange}
                                                    value={form.ifsc_code?.toUpperCase()}
                                                    error={errors.ifsc_code}
                                                    errorMessage={errors.ifsc_code}
                                                    requiredField
                                                />
                                            </div>

                                            <div className="wraper !mb-0 lg:!mb-[20px]">
                                                <div className='box'>
                                                    <CommonInput
                                                        name="bank_name"
                                                        label="Bank Name"
                                                        type='text'
                                                        onChange={handleChange}
                                                        value={form.bank_name}
                                                        error={errors.bank_name}
                                                        errorMessage={errors.bank_name}
                                                        requiredField
                                                    />
                                                    {isifscresponse && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                                                        <CommonLoader />
                                                    </div>}
                                                </div>
                                                <div className='box'>
                                                    <CommonInput
                                                        name="branch_name"
                                                        label="Branch Name"
                                                        type='text'
                                                        onChange={handleChange}
                                                        value={form.branch_name}
                                                        error={errors.branch_name}
                                                        errorMessage={errors.branch_name}
                                                        requiredField
                                                    />
                                                    {isifscresponse && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                                                        <CommonLoader />
                                                    </div>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className='!mb-10'>
                                            <label className="block text-sm font-medium mb-2!">Business Logo</label>
                                            <div className="">
                                                <div className="relative">
                                                    <ImageUploader
                                                        value={logo}
                                                        preview={logoPreview}
                                                        onChange={(file: any | null, preview: string | null) => businessLogoChangeHandler(file, preview)}
                                                        error={logoError?.length > 0}
                                                        errorMessage={logoError}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex-1 lg:!ml-7">
                                        <div className="form_wrap !mb-0">
                                            <div className='wraper'>
                                                <CommonInput
                                                    name="GSTIN"
                                                    label="GSTIN"
                                                    type='text'
                                                    value={form.GSTIN}
                                                    error={errors.GSTIN}
                                                    errorMessage={errors.GSTIN}
                                                    requiredField
                                                />
                                                <CommonInput
                                                    name="PAN"
                                                    label="PAN"
                                                    type='text'
                                                    value={form.PAN.toUpperCase()}
                                                    error={errors.PAN}
                                                    errorMessage={errors.PAN}
                                                    requiredField
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium !mb-2">PAN Card</label>
                                            <div className="">
                                                <div className="relative">
                                                    <div className="relative group">
                                                        <div className="w-full">
                                                            <div
                                                                className="common_border rounded-lg !p-4 flex items-center justify-center flex-col cursor-pointer transition-colors"
                                                            >
                                                                <img src={sellerDetails?.SellerKYC?.id_proof} alt="PAN Card Preview"
                                                                    className="max-h-60 rounded-lg border border-gray-200" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {showOtpModal ? (
                                    <CommonModal
                                        open={showOtpModal}
                                        onClose={handleClose}
                                        title="Enter OTP"
                                        className="!w-[95%] max-w-[550px]" // Single width for all screens
                                    >
                                        <form
                                            onSubmit={async (e) => {
                                                e.preventDefault();
                                                VerifyOtp();
                                            }}
                                            className="otp_form"
                                        >
                                            <div className="text-center">
                                                <p className="font-base mb-4">
                                                    {`To update your account details, please enter the OTP sent to your email: ${user?.email}.`}
                                                </p>
                                                <div className="otp_input_container flex justify-center gap-2">
                                                    {otp.map((digit, index) => (
                                                        <input
                                                            key={index}
                                                            type="tel"
                                                            maxLength={1}
                                                            value={digit}
                                                            onChange={(e) => handleOTPChange(e, index)}
                                                            onKeyDown={(e) => handleKeyDown(e, index)}
                                                            onPaste={(e) => handlePaste(e, index)}
                                                            id={`otp-input-${index}`}
                                                            className="otp_input common_border rounded-md"
                                                            style={{
                                                                width: "40px",
                                                                height: "40px",
                                                                textAlign: "center",
                                                                fontSize: "20px",
                                                            }}
                                                        />
                                                    ))}
                                                </div>

                                                {errors.otp && <p className="error !mt-1">{errors.otp}</p>}
                                            </div>

                                            <div className="flex justify-center !my-3 gap-3">
                                                {!canResend ? (
                                                    <button type="submit" className="btn common_btn">
                                                        Verify (00:{timeLeft})
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="btn common_btn"
                                                        onClick={async () => {
                                                            await sendOTP();
                                                            setOtp(Array.from({ length: 6 }, () => ""));
                                                            setTimerKey((k) => k + 1);
                                                        }}
                                                    >
                                                        Resend OTP
                                                    </button>
                                                )}
                                            </div>
                                        </form>
                                    </CommonModal>

                                ) : (
                                    <div className="flex justify-center lg:!justify-end !my-3 lg:!mt-4 gap-3">
                                        <button
                                            onClick={async () => {
                                                if (validateStep()) {
                                                    await sendOTP();
                                                    setShowOtpModal(true);
                                                }
                                            }}
                                            className="!px-5 !py-2 bg-[var(--sk-primary-color)] text-white rounded-lg transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105 cursor-pointer"
                                        >
                                            <Save className="h-4 w-4" />
                                            Save
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    }
                </div>
            </div>


            <CommonModal open={isCropperOpen} onClose={handleCropperClose} title='Crop Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen}
                    imageUrl={currentImageToCrop}
                    onClose={handleCropperClose}
                    onCropComplete={handleCropComplete}
                    cropWidth={400}
                    cropHeight={400}
                    className='max-h-[75vh]'
                />
            </CommonModal>

            <CommonModal open={isCropperOpen2} onClose={handleCropperClose2} title='Crop Business Logo' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <CropperModal
                    isOpen={isCropperOpen2}
                    imageUrl={currentImageToCrop2}
                    onClose={handleCropperClose2}
                    onCropComplete={handleCropComplete2}
                    cropWidth={400}
                    cropHeight={400}
                    className='max-h-[75vh]'
                />
            </CommonModal>

            <CommonModal open={isDeleteModalOpen} onClose={handleCloseDeleteModal} title='Delete Image' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                <div className="flex flex-col gap-4">
                    <p className="">Are you sure you want to delete this image?</p>
                    <div className="w-full flex items-center gap-4 justify-end">
                        <button
                            onClick={handleCloseDeleteModal}
                            className="common_btn2_active"
                        >
                            No
                        </button>
                        <button
                            onClick={handleDeleteImage}
                            className="common_btn2 !py-[2px] "
                        >
                            Yes
                        </button>
                    </div>
                </div>
            </CommonModal>


        </ClientLayout>
    )
}

export default ProfilePage