'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import { useRouter, useParams } from 'next/navigation';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { useEffect, useState } from 'react';
import { post, get, patch, put } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { buildBlockedKeywordMessage, checkNumber, getPasswordChecks, isValidAccountFormat, isValidatePhoneNumber, isValidGSTINFormat, isValidIFSC, isValidPAN } from '@/lib/common';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import RoleGuard from '@/components/adminComponents/RoleGuard';
import Image from 'next/image';
import ImageUploader from '@/components/adminComponents/ImageUploader';
import axios from 'axios';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';
import { Router } from 'lucide-react';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';

export default function AddEditOperatorPage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={["admin", "operator"]}>
                <SellerPageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const SellerPageContent = () => {
    const { id } = useParams();

    type FormFields = {
        first_name: string;
        last_name: string;
        email: string;
        password: string;
        confirm_password: string;
        phone_no: string;
        mobile_number: string;
        gender: string;
        address1: string;
        landmark: string;
        city: string;
        state: string;
        country: string;
        pincode: string;
        business_name: string;
        business_tag: string;
        bank_business_name: string;
        bank_name: string;
        account_number: string;
        branch_name: string;
        ifsc_code: string;
        fake_seller: boolean,
        GSTIN: string,
        PAN: string
        [key: string]: any;
    };
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState<FormFields>({
        first_name: '', last_name: '', email: '', password: '', confirm_password: '', phone_no: '',
        mobile_number: '', gender: 'male', address1: '', landmark: '', city: '', state: '', country: '', pincode: '',
        business_name: '', business_tag: '', bank_business_name: '', bank_name: '', account_number: '', branch_name: '',
        ifsc_code: '', fake_seller: false, GSTIN: "", PAN: ""
    });
    const [user, setUser] = useState<any>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [logo, setLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [logoError, setLogoError] = useState<string>("");
    const [id_proof_File, setid_proof_File] = useState<File | null>(null);
    const [idProofError, setIdProofError] = useState<string>("");
    const [id_proof_preview, setid_proof_preview] = useState<string | null>(null);

    const router = useRouter()

    const isEditMode = id !== 'new';

    const newErrors: Record<string, string> = {};
    const { allBlockKeywords } = useBlockedKeywords();

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value, type } = e.target as HTMLInputElement;

        const finalValue = name === "fake_seller"
            ? (e.target as HTMLInputElement).checked
            : name === "ifsc_code"
                ? value.toUpperCase()
                : value;

        if (name !== "fake_seller") {
            const trimmedInput =
                typeof finalValue === "string"
                    ? finalValue.trim().toLowerCase()
                    : "";

            const matchedKeywords = allBlockKeywords?.filter((keyword: string) =>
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
        }
        if (name === "ifsc_code" && typeof finalValue === "string") {
            if (finalValue === "") {
                setForm(f => ({ ...f, bank_name: "", branch_name: "" }));
            } else if (isValidIFSC(finalValue)) {
                fetchBankDetails(finalValue);
            }
        }

        if (name === "pincode") {
            if (value === "") {
                setForm(f => ({ ...f, city: "", state: "" }));
            } else if (/^\d{6}$/.test(value)) {
                getPincodeDetails(value);
            }
        }
        setForm(f => ({ ...f, [name]: finalValue }));
    };





    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const handleCropperClose = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };

    const panImageChangeHandler = (file: File, preview: any) => {
        console.log("File:", file, "Preview:", preview);
        setIdProofError("");

        if (!file) {
            setid_proof_File(null);
            setid_proof_preview(null);
            return;
        }

        if (!file.type.startsWith('image/')) {
            setIdProofError("Please upload a valid image file.");
            return;
        }

        if (file.size > 1 * 1024 * 1024) {
            setIdProofError("File size must be less than 1 MB.");
            return;
        }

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

    const handleCropComplete = (croppedImageBlob: Blob) => {
        if (!pendingFile) return;

        const croppedFile = new File([croppedImageBlob], pendingFile.name, {
            type: 'image/jpeg',
            lastModified: Date.now(),
        });

        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            setid_proof_File(croppedFile);
            setid_proof_preview(previewUrl);
        };
        reader.readAsDataURL(croppedFile);

        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };



    const [isCropperOpen2, setIsCropperOpen2] = useState(false);
    const [currentImageToCrop2, setCurrentImageToCrop2] = useState<string>('');
    const [pendingFile2, setPendingFile2] = useState<File | null>(null);

    const handleCropperClose2 = () => {
        setIsCropperOpen2(false);
        setCurrentImageToCrop2('');
        setPendingFile2(null);
    };


    const businessLogoChangeHandler = (file: File, preview: any) => {
        console.log("File:", file, "Preview:", preview);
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




    const getUserData = async () => {
        setLoading(true);
        try {
            const response = await get(`/admin/user/${id}`);
            const usr = response?.data?.data || {};
            setUser(usr);
            setForm({
                first_name: usr.first_name || '',
                last_name: usr.last_name || '',
                email: usr.email || '',
                password: '',
                confirm_password: '',
                phone_no: usr.phone_no || '',
                // Seller fields
                mobile_number: usr.sellerProfile?.mobile_number || '',
                gender: usr.sellerProfile?.gender || 'male',
                address1: usr.sellerProfile?.address1 || '',
                landmark: usr.sellerProfile?.landmark || '',
                city: usr.sellerProfile?.city || '',
                state: usr.sellerProfile?.state || '',
                country: usr.sellerProfile?.country || 'India',
                pincode: usr.sellerProfile?.pincode || '',
                business_name: usr.sellerProfile?.business_name || '',
                logo: usr.sellerProfile?.business_logo || '',
                business_tag: usr.sellerProfile?.business_tag || '',
                bank_business_name: usr.sellerProfile?.bank_business_name || '',
                bank_name: usr.sellerProfile?.bank_name || '',
                account_number: usr.sellerProfile?.account_number || '',
                branch_name: usr.sellerProfile?.branch_name || '',
                ifsc_code: usr.sellerProfile?.ifsc_code || '',
                fake_seller: usr.sellerProfile?.fake_seller || false,
                id_proof: usr.SellerKYC?.id_proof || '',
                GSTIN: usr.SellerKYC?.GSTIN || '',
                PAN: usr.SellerKYC?.PAN || '',
            });
            setid_proof_File(usr.SellerKYC?.id_proof);
            setLogo(usr.sellerProfile?.business_logo)

        } catch (error) {
            _ERROR('Error fetching user');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isEditMode) {
            getUserData();
        }
    }, [isEditMode, id]);

    // const validateStep = (isEditMode: boolean = false) => {
    //     let valid = true;
    //     const newErrors: Record<string, string> = {};

    //     const requiredFields: (keyof FormFields)[] = [
    //         'first_name', 'last_name', 'email', 'phone_no',
    //         'gender', 'address1', 'city', 'state', 'pincode',
    //         'business_name', 'business_tag', 'bank_name', 'account_number',
    //         'branch_name', 'ifsc_code', 'GSTIN', 'PAN'
    //     ];

    //     const passwordFilled = form.password?.trim() !== '' || form.confirm_password?.trim() !== '';
    //     if (!isEditMode || passwordFilled) {
    //         requiredFields.push('password', 'confirm_password');
    //     }

    //     for (const field of requiredFields) {
    //         const value = form[field];

    //         if (!value || value.trim?.() === '') {
    //             newErrors[field] = 'This field is required.';
    //             valid = false;
    //         } else {
    //             if (field === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
    //                 newErrors[field] = 'Enter a valid email address.';
    //                 valid = false;
    //             }
    //             if (field === 'phone_no' && !isValidatePhoneNumber(value)) {
    //                 newErrors[field] = 'Enter a valid phone number.';
    //                 valid = false
    //             }

    //             if ((field === 'password') && (!isEditMode || passwordFilled)) {
    //                 if (
    //                     value.length < 8 ||
    //                     !checks.hasUpper ||
    //                     !checks.hasLower ||
    //                     !checks.hasNumber ||
    //                     !checks.hasSpecial
    //                 ) {
    //                     valid = false;
    //                 }
    //             }

    //             if ((field === 'confirm_password') && (!isEditMode || passwordFilled)) {
    //                 if (value !== form.password) {
    //                     newErrors[field] = 'Confirm password does not match.';
    //                     valid = false;
    //                 }
    //             }

    //             if (field === 'account_number' && !isValidAccountFormat(value)) {
    //                 newErrors[field] = 'Enter a valid account number';
    //                 valid = false;
    //             }

    //             if (field === 'GSTIN' && !isValidGSTINFormat(value)) {
    //                 newErrors[field] = 'Enter a valid GST number';
    //                 valid = false;
    //             }

    //             if (field === 'ifsc_code' && !isValidIFSC(value)) {
    //                 newErrors[field] = 'Enter a valid IFSC Code';
    //                 valid = false;
    //             }

    //             if (field === 'PAN' && !isValidPAN(value)) {
    //                 newErrors[field] = 'Enter a valid PAN number';
    //                 valid = false;
    //             }
    //             if (!id_proof_File || id_proof_File === null) {
    //                 setIdProofError('Please provide an image of your PAN card.');
    //                 valid = false
    //             }
    //             if (!logo || logo === null) {
    //                 setLogoError('We kindly ask you to submit your business logo.');
    //                 valid = false
    //             }
    //         }
    //     }
    //     setErrors(newErrors);
    //     return valid;
    // };

    const validateStep = (isEditMode: boolean = false) => {
        let valid = true;
        const newErrors: Record<string, string> = {};

        const requiredFields: (keyof FormFields)[] = [
            'first_name', 'last_name', 'email', 'phone_no',
            'gender', 'address1', 'city', 'state', 'pincode',
            'business_name', 'business_tag', 'bank_name', 'account_number',
            'branch_name', 'ifsc_code'
        ];

        const passwordFilled = form.password?.trim() !== '' || form.confirm_password?.trim() !== '';
        if (!isEditMode || passwordFilled) {
            requiredFields.push('password', 'confirm_password');
        }

        for (const field of requiredFields) {
            const value = form[field];

            if (!value || value.trim?.() === '') {
                newErrors[field] = 'This field is required.';
                valid = false;
                continue;
            }

            if (field === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
                newErrors[field] = 'Enter a valid email address.';
                valid = false;
            }

            if (field === 'phone_no' && !isValidatePhoneNumber(value)) {
                newErrors[field] = 'Enter a valid phone number.';
                valid = false;
            }

            if (field === 'password' && (!isEditMode || passwordFilled)) {
                if (
                    value.length < 8 ||
                    !checks.hasUpper ||
                    !checks.hasLower ||
                    !checks.hasNumber ||
                    !checks.hasSpecial
                ) {
                    valid = false;
                }
            }

            if (field === 'confirm_password' && (!isEditMode || passwordFilled)) {
                if (value !== form.password) {
                    newErrors[field] = 'Confirm password does not match.';
                    valid = false;
                }
            }

            if (field === 'ifsc_code' && !isValidIFSC(value)) {
                newErrors[field] = 'Enter a valid IFSC Code';
                valid = false;
            }

            if (field === 'account_number' && !isValidAccountFormat(value)) {
                newErrors[field] = 'Enter a valid account number';
                valid = false;
            }
        }

        if (!form.fake_seller) {
            if (!form.GSTIN || form.GSTIN.trim() === '' || !isValidGSTINFormat(form.GSTIN)) {
                newErrors.GSTIN = 'Enter a valid GST number';
                valid = false;
            }

            if (!form.PAN || form.PAN.trim() === '' || !isValidPAN(form.PAN)) {
                newErrors.PAN = 'Enter a valid PAN number';
                valid = false;
            }

            if (!id_proof_File) {
                setIdProofError('Please upload PAN card image.');
                valid = false;
            }
        }

        if (!logo) {
            setLogoError('Please upload a business logo.');
            valid = false;
        }

        setErrors(newErrors);
        return valid;
    };

    const handleSave = async () => {
        if (!validateStep(isEditMode)) return;

        setLoading(true);

        try {
            const userPayload: any = {
                first_name: form.first_name,
                last_name: form.last_name,
                phone_no: form.phone_no,
            };

            if (!isEditMode || (user.email !== form.email)) {
                userPayload.email = form.email;
            }

            if (form.password) {
                userPayload.password = form.password;
            }

            let user_id = id;
            if (isEditMode) {
                await patch(`/admin/user/${id}`, userPayload);
            } else {
                userPayload.role_id = 3;
                userPayload.approval_status_id = 2;
                const res = await post('/admin/user', userPayload);
                if (res.data.success) {
                    user_id = res.data.data.id;
                } else {
                    _ERROR('Failed to create seller.');
                }
            }
            const profileFields: (keyof typeof form)[] = [
                'mobile_number', 'gender', 'address1', 'city', 'state', 'landmark', 'country', 'pincode',
                'business_name', 'business_tag', 'bank_business_name', 'bank_name', 'account_number',
                'branch_name', 'ifsc_code', 'fake_seller', 'GSTIN', 'PAN'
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
            await put(`/admin/user-profile/${user_id}`, fd);
            if (isEditMode) {
                await getUserData();
                _SUCCESS('Seller updated successfully.');
            } else {
                _SUCCESS('Seller created successfully.');
            }
            router.push("/admin/seller")
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Error creating seller profile.');
        } finally {
            setLoading(false);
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

    const checks = getPasswordChecks(form.password);
    const passed = Object.values(checks).every(Boolean);

    const [isifscresponse, setisifscresponse] = useState(false);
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
                    setErrors((prev) => ({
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
            setErrors((prev) => ({
                ...prev,
                ifsc_code: "Enter a valid IFSC CODE.",
            }));
            setisifscresponse(false);
        }
    };


    const [isPincode, setisPincode] = useState(false);
    const getPincodeDetails = async (value: string) => {
        try {
            setisPincode(true);
            const response = await axios.get(`https://api.postalpincode.in/pincode/${value}`);
            const data = response?.data?.[0];

            if (response.status === 200 && data.Status === "Success" && data.PostOffice?.length) {
                const fetchedDistrict = data.PostOffice[0].District;
                const fetchedState = data.PostOffice[0].State;
                setForm((prev: any) => ({
                    ...prev,
                    city: fetchedDistrict,
                    state: fetchedState,
                }));

                setErrors((prev) => ({ ...prev, pincode: "", city: "", state: "" }));
            } else {
                setForm((prev: any) => ({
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

    return (
        <>
            <AdminLayout>
                <div className="cardbox">
                    <div className='!mb-4'>
                        <div className='!mb-1'>
                            <div className="flex items-start justify-between">
                                <h2 className="cardhead">Seller Information</h2>
                                <div
                                    className="flex items-center gap-2 cursor-pointer select-none"
                                    onClick={() => setForm(f => ({ ...f, fake_seller: !f.fake_seller }))}
                                >
                                    <input
                                        type="checkbox"
                                        name="fake_seller"
                                        checked={form.fake_seller}
                                        onChange={handleChange}
                                        className="w-4 h-4 cursor-pointer"
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                    <label className="cursor-pointer font-medium">
                                        Fake Seller
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="form_wrap">
                            <div className='wraper'>
                                <CommonInput
                                    name="first_name"
                                    label="First Name"
                                    type='text'
                                    onChange={handleChange}
                                    value={form.first_name}
                                    error={errors.first_name}
                                    errorMessage={errors.first_name}
                                    requiredField
                                />
                                <CommonInput
                                    name="last_name"
                                    label="Last Name"
                                    type='text'
                                    onChange={handleChange}
                                    value={form.last_name}
                                    error={errors.last_name}
                                    errorMessage={errors.last_name}
                                    requiredField
                                />
                            </div>
                            <div className='wraper'>
                                <CommonInput
                                    name="email"
                                    label="Email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    error={errors.email}
                                    errorMessage={errors.email}
                                    requiredField
                                />
                                <CommonInput
                                    name="phone_no"
                                    onChange={handleChange}
                                    label="Phone Number"
                                    value={form.phone_no}
                                    type="text"
                                    onKeyDown={(e) => checkNumber(e, form.phone_no, 10)}
                                    error={errors.phone_no}
                                    errorMessage={errors.phone_no}
                                    requiredField
                                />
                            </div>
                            <div className="wraper">
                                <div className='box'>
                                    <CommonInput
                                        name="password"
                                        onChange={handleChange}
                                        label="Password"
                                        type={showPassword ? "text" : "password"}
                                        value={form.password}
                                        error={errors.password}
                                        errorMessage={errors.password}
                                        requiredField
                                    />
                                    <span className="cursor-pointer absolute right-4 top-3" onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? (
                                            <i className="fa-solid fa-eye"></i>
                                        ) : (
                                            <i className="fa-solid fa-eye-slash"></i>
                                        )}
                                    </span>
                                    {form.password.length > 0 && !passed && (
                                        <div>
                                            <ul className="mt-2 space-y-1 text-sm">
                                                <span>Password must include:</span>
                                                {Object.entries({
                                                    "At least 8 characters": checks.minLength,
                                                    "One uppercase letter": checks.hasUpper,
                                                    "One lowercase letter": checks.hasLower,
                                                    "One number": checks.hasNumber,
                                                    "One special character": checks.hasSpecial,
                                                }).map(([label, ok]) => (
                                                    <li key={label} className="flex items-center">
                                                        <span className={ok ? 'text-green-600' : 'text-red-500'}>
                                                            {ok ? '✔' : '✖'}
                                                        </span>
                                                        <span className={`ml-2 ${ok ? 'text-green-600' : 'text-red-500'}`}>
                                                            {label}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                <div className='box'>
                                    <CommonInput
                                        name="confirm_password"
                                        onChange={handleChange}
                                        label="Confirm Password"
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={form.confirm_password}
                                        error={errors.confirm_password}
                                        errorMessage={errors.confirm_password}
                                        requiredField
                                    />
                                    <span className="absolute right-4 top-3" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                        {showConfirmPassword ? (
                                            <i className="fa-solid fa-eye"></i>
                                        ) : (
                                            <i className="fa-solid fa-eye-slash"></i>
                                        )}
                                    </span>
                                </div>
                            </div>
                            <div className=''>
                                <div className="form_wrap !mb-0">
                                    {/* <div className='!ml-3 flex gap-3 items-center'> */}
                                    <div className='wraper'>
                                        <div className="flex items-center gap-5">
                                            <label className="font-medium">Gender <span className='text-[var(--sk-primary-color)] '>{`*`}</span></label>
                                            <label className="flex items-center gap-1 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="gender"
                                                    value="male"
                                                    checked={form.gender === 'male'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 cursor-pointer"
                                                />
                                                Male
                                            </label>

                                            <label className="flex items-center gap-1 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="gender"
                                                    value="female"
                                                    checked={form.gender === 'female'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 cursor-pointer"
                                                />
                                                Female
                                            </label>

                                            <label className="flex items-center gap-1 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="gender"
                                                    value="other"
                                                    checked={form.gender === 'other'}
                                                    onChange={handleChange}
                                                    className="w-4 h-4 cursor-pointer"
                                                />
                                                Other
                                            </label>
                                        </div>
                                        {errors.gender && (
                                            <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>


                    <div className='!mb-4'>
                        <h2 className='cardhead'>Address Information</h2>
                        <div className="form_wrap">
                            <div className='wraper'>
                                <CommonInput
                                    name="address1"
                                    label="Address"
                                    type='text'
                                    onChange={handleChange}
                                    value={form.address1}
                                    error={errors.address1}
                                    errorMessage={errors.address1}
                                    requiredField
                                />
                                <CommonInput
                                    name="pincode"
                                    label="Pincode"
                                    type='text'
                                    maxLength={6}
                                    onChange={handleChange}
                                    onKeyDown={(e) => checkNumber(e, form.pincode, 6)}
                                    value={form.pincode}
                                    error={errors.pincode}
                                    errorMessage={errors.pincode}
                                    requiredField
                                />
                            </div>
                            <div className='wraper'>
                                <div className='box'>
                                    <CommonInput
                                        name="city"
                                        label="City"
                                        type='text'
                                        onChange={handleChange}
                                        value={form.city}
                                        error={errors.city}
                                        errorMessage={errors.city}
                                        requiredField
                                    />
                                    {isPincode && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                                        <CommonLoader />
                                    </div>}
                                </div>
                                <div className="box">
                                    <CommonInput
                                        name="state"
                                        label="State"
                                        type='text'
                                        onChange={() => ""}
                                        value={form.state}
                                        error={errors.state}
                                        errorMessage={errors.state}
                                        requiredField
                                    />
                                    {isPincode && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                                        <CommonLoader />
                                    </div>}
                                </div>
                            </div>

                            <div className='wraper'>
                                <CommonInput
                                    name="landmark"
                                    label="Landmark"
                                    type='text'
                                    onChange={handleChange}
                                    value={form.landmark}
                                    error={errors.landmark}
                                    errorMessage={errors.landmark}
                                />
                            </div>


                        </div>
                    </div>


                    <div className='!mb-4'>
                        <h2 className='cardhead'>Account Details</h2>
                        <div className=''>
                            <div className='lg:flex lg:!w-full lg:items-center lg:gap-x-[10px] lg:gap-y-0' >
                                {/* <div className='form_wrap'>
                                    <div className='!mb-[2%]'>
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
                                    </div>
                                    <div className=''>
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
                                </div> */}

                                <div className='form_wrap sm:!mb-4'>
                                    <div className='wraper'>
                                        {/* <div className=''> */}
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
                                        {/* </div> */}
                                        {/* <div className=''> */}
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
                                        {/* </div> */}
                                    </div>
                                    <div className='wraper'>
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

                                    <div className="wraper">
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
                                    <label className="block text-sm font-medium mb-2!">Business Logo<span className='text-[#2B96D5]'>*</span></label>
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
                        </div>
                    </div>
                    {!form?.fake_seller &&
                        <div className='!mb-4'>
                            <h2 className='cardhead'>KYC Details</h2>
                            <div className="form_wrap mb-0!">
                                <div className='wraper'>
                                    <CommonInput
                                        name="GSTIN"
                                        label="GSTIN"
                                        type='text'
                                        onChange={handleChange}
                                        value={form.GSTIN}
                                        error={errors.GSTIN}
                                        errorMessage={errors.GSTIN}
                                        requiredField
                                    />
                                    <CommonInput
                                        name="PAN"
                                        label="PAN"
                                        type='text'
                                        onChange={handleChange}
                                        value={form.PAN.toUpperCase()}
                                        error={errors.PAN}
                                        errorMessage={errors.PAN}
                                        requiredField
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium !mb-2">PAN Card <span className='text-[#2B96D5]'>*</span></label>
                                <div className="">
                                    <div className="relative">
                                        <ImageUploader
                                            value={id_proof_File}
                                            preview={id_proof_preview}
                                            onChange={(file: any | null, preview: string | null) => panImageChangeHandler(file, preview)}
                                            error={idProofError?.length > 0}
                                            errorMessage={idProofError}
                                        />
                                    </div>

                                </div>
                            </div>
                        </div>
                    }
                    <div className=' flex justify-end'>
                        <button
                            type="button"
                            className="common_btn2"
                            onClick={handleSave}
                        >
                            {isEditMode ? "Update" : "Submit"}
                        </button>
                    </div>

                </div>


                <CommonModal open={isCropperOpen} onClose={handleCropperClose} title='Crop ID Proof' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
                    <CropperModal
                        isOpen={isCropperOpen}
                        imageUrl={currentImageToCrop}
                        onClose={handleCropperClose}
                        onCropComplete={handleCropComplete}
                        cropWidth={800}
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
            </AdminLayout >
        </>
    )
}