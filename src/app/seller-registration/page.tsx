"use client";

import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Building, MapPin, CreditCard, Upload, Check, FileText } from 'lucide-react';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import ImageUploader from '@/components/adminComponents/ImageUploader';
import { checkNumber, isValidGSTINFormat, isValidIFSC, isValidPAN } from '@/lib/common';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import axios from 'axios';
import CommonLoader from '@/components/CommonComponent/CommonLoader/page';
import { get, post } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { useRouter } from 'next/navigation';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';

interface FormData {
    // Step 1
    gstin: string;
    pan: string;
    panCard: File | null;
    businessName: string;
    businessTag: string;
    // Step 2
    address: string;
    pincode: string;
    city: string;
    state: string;
    landmark: string;
    // Step 3
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    branchName: string;
    location: string;
    phone: string;
}

const MultiStepForm: React.FC = () => {
    const router = useRouter();

    const { user } = useClientAuth();
    useEffect(() => {
        if ((user?.approval_status?.title === "pending") || (user?.approval_status?.title === "rejected")) {
            router.push('/approval');
        }
    }, [])

    const [currentStep, setCurrentStep] = useState(1);
    const [isAnimating, setIsAnimating] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<FormData>({
        gstin: '',
        pan: '',
        panCard: null,
        businessName: '',
        businessTag: '',
        address: '',
        pincode: '',
        city: '',
        state: '',
        landmark: '',
        accountNumber: '',
        ifscCode: '',
        bankName: '',
        branchName: '',
        location: '',
        phone: ""
    });
    const [id_proof_File, setid_proof_File] = useState<File | null | any>(null);
    const [idProofError, setIdProofError] = useState<string>("");
    const [id_proof_preview, setid_proof_preview] = useState<string | null>(null);
    const [logo, setLogo] = useState<File | null | any>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [logoError, setLogoError] = useState<string>("");
    const [sellerProfileSubmitted, setSellerProfileSubmitted] = useState(false);

    const [errors, setErrors] = useState<Partial<FormData>>({});

    const steps = [
        { number: 1, title: 'Business Document', icon: Building },
        { number: 2, title: 'Address Details', icon: MapPin },
        { number: 3, title: 'Bank Information', icon: CreditCard },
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
                setFormData((prev: any) => ({
                    ...prev,
                    city: fetchedDistrict,
                    state: fetchedState,
                }));

                setErrors((prev) => ({ ...prev, pincode: "", city: "", state: "" }));
            } else {
                setFormData((prev: any) => ({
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



    const [isifscresponse, setisifscresponse] = useState(false);
    const fetchBankDetails = async (ifsc_code: string) => {
        try {
            setisifscresponse(true);
            const res = await axios.get(`https://ifsc.razorpay.com/${ifsc_code}`);
            console.log(res, "ifsc_code_response");

            if (res?.status === 200) {
                setTimeout(() => {
                    setFormData((prev: any) => ({
                        ...prev,
                        bankName: res.data.BANK,
                        branchName: res.data.BRANCH,
                    }));
                    setErrors((prev) => ({
                        ...prev,
                        ifscCode: '',
                        bankName: "",
                        branchName: "",
                    }));
                    setisifscresponse(false);
                }, 2000);
            }
        } catch (error: any) {
            setFormData((prev: any) => ({
                ...prev,
                bankName: "",
                branchName: "",
            }));
            setErrors((prev) => ({
                ...prev,
                ifscCode: "Enter a valid IFSC CODE.",
            }));
            setisifscresponse(false);
        }
    };

    const handleInputChange = (field: keyof FormData, value: string | File | null | any) => {
        if (field === 'pan') {
            if (typeof value === 'string') {
                // Check the length of the PAN
                const upperCaseValue = value.toUpperCase();
                if (upperCaseValue.length > 10) {
                    return;
                }
                if (upperCaseValue.length === 10 && !isValidPAN(upperCaseValue)) {
                    setErrors(prev => ({ ...prev, [field]: 'Invalid PAN format.' }));
                    return; // Exit the function if the error is found
                }
            }
        }

        if (field === "gstin") {
            if (typeof value === 'string') {
                // Check the length of the GSTIN
                const upperCaseValue = value.toUpperCase();
                if (upperCaseValue.length > 15) {
                    return;
                }
                if (upperCaseValue.length === 15 && !isValidGSTINFormat(upperCaseValue)) {
                    setErrors(prev => ({ ...prev, [field]: 'Invalid GSTIN format.' }));
                    return; // Exit the function if the error is found
                }
            }
        }


        if (field === "pincode" && value === "") {
            setFormData(f => ({ ...f, city: "", state: "" }));
        }
        if (field === "pincode" && /^\d{6}$/.test(value)) {
            getPincodeDetails(value);
        }


        if (field === "accountNumber") {
            if (typeof value === "string") {
                // Check the length of the account number
                if (value.length > 18) {
                    // setErrors(prev => ({ ...prev, [field]: 'Account number cannot be greater than 18 characters.' }));
                    return; // Exit the function if the error is found
                }

                // Allow empty input; check if the value is numeric and does not contain +, -, or e
                if (value.length > 0 && !/^\d+$/.test(value)) {
                    setErrors(prev => ({ ...prev, [field]: 'Account number must be numeric.' }));
                    return; // Exit the function if the error is found
                }
            }
        }


        if (field === 'ifscCode' && value === "") {
            setFormData(f => ({ ...f, bankName: "", branchName: "" }));
        }

        if (field === 'ifscCode') {
            if (typeof value === "string") {
                // Check the length of the IFSC code
                if (value.length > 11) {
                    // setErrors(prev => ({ ...prev, [field]: 'IFSC code cannot be greater than 11 characters.' }));
                    return; // Exit the function if the error is found
                }

                // Allow empty input; check if the value is a valid IFSC code only when the length is 11
                if (value.length === 11) {
                    if (!isValidIFSC(value)) {
                        setErrors(prev => ({ ...prev, [field]: 'Invalid IFSC code' }));
                        return; // Exit the function if the error is found
                    } else {
                        // Clear the error if the IFSC code is valid
                        fetchBankDetails(value);
                        setErrors(prev => ({ ...prev, [field]: undefined }));
                    }
                } else if (value.length === 0) {
                    // Clear error if the input is empty
                    setErrors(prev => ({ ...prev, [field]: undefined }));
                }
            }
        }


        // --- Address validation ---
        // if (field === "address") {
        //     if (typeof value === "string") {
        //         const trimmed = value.trim();

        //         // Require at least 2 words (flat/building/street)
        //         if (trimmed.length === 0) {
        //             setErrors(prev => ({ ...prev, [field]: 'Address is required.' }));
        //             return;
        //         }

        //         const words = trimmed.split(/\s+/);
        //         if (words.length < 2) {
        //             setErrors(prev => ({ ...prev, [field]: 'Please include building name, street name or flat number.' }));
        //             return;
        //         }
        //     }
        // }
        if (field === "address") {
            // just update state normally, no early return
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }





        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    const validateAddress = (value: string) => {
        const trimmed = value.trim();

        if (trimmed.length === 0) {
            setErrors(prev => ({ ...prev, address: 'Address is required.' }));
            return false;
        }

        const words = trimmed.split(/\s+/);
        if (words.length < 2) {
            setErrors(prev => ({ ...prev, address: 'Please include building name, street name or flat number.' }));
            return false;
        }

        setErrors(prev => ({ ...prev, address: undefined }));
        return true;
    };




    // const panImageChangeHandler = (file: File | null, preview: any) => {
    //     console.log("File:", file, "Preview:", preview);
    //     setIdProofError("");

    //     // Check if the file is null or undefined
    //     if (!file) {
    //         setid_proof_File(null);
    //         setid_proof_preview(null);
    //         return;
    //     }

    //     // Check if the file type is an image
    //     if (!file.type.startsWith('image/')) {
    //         setIdProofError("Please upload a valid image file.");
    //         return;
    //     }

    //     // Check if the file size exceeds 1 MB
    //     if (file.size > 1 * 1024 * 1024) {
    //         setIdProofError("File size must be less than 1 MB.");
    //         return;
    //     }

    //     const img = new window.Image();
    //     img.onload = () => {
    //         // Check image dimensions
    //         if (img.width > 800 || img.height > 400) {
    //             setIdProofError("Image dimensions must be less than 800x400 pixels.");
    //         } else {
    //             setid_proof_File(file);
    //             setid_proof_preview(preview);
    //         }
    //     };
    //     img.src = URL.createObjectURL(file);
    // };


    // const businessLogoChangeHandler = (file: File, preview: any) => {
    //     console.log("File:", file, "Preview:", preview);
    //     setLogoError("");

    //     if (!file) {
    //         setLogo(null);
    //         setLogoPreview(null);
    //         return;
    //     }

    //     if (!file.type.startsWith('image/')) {
    //         setLogoError("Please upload a valid image file.");
    //         return;
    //     }

    //     if (file.size > 1 * 1024 * 1024) {
    //         setLogoError("File size must be less than 1 MB.");
    //         return;
    //     }

    //     const img = new window.Image();
    //     img.onload = () => {
    //         if (img.width > 400 || img.height > 400) {
    //             setLogoError("Image dimensions must be less than 400x400 pixels.");
    //         } else {
    //             setLogo(file);
    //             setLogoPreview(preview);
    //         }
    //     };
    //     img.src = URL.createObjectURL(file);
    // };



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

        // const newGalleryImages = [...galleryImages, croppedFile];

        const reader = new FileReader();
        reader.onload = (e) => {
            const previewUrl = e.target?.result as string;
            setid_proof_File(croppedFile);
            setid_proof_preview(previewUrl);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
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





    const validateStep = (step: number): boolean => {
        const newErrors: Partial<FormData> = {};
        let hasFileError = false;

        if (step === 1) {
            if (!formData.gstin) newErrors.gstin = 'GSTIN is required';
            if (!formData.pan) newErrors.pan = 'PAN is required';
            if (!formData.businessName) newErrors.businessName = 'Business Name is required';
            if (!formData.businessTag) newErrors.businessTag = 'Business Tag is required';
            if (!formData.phone) newErrors.phone = 'Phone is required';
            if (formData.phone.length !== 10) newErrors.phone = 'Enter a valid phone number';
            if (!logo) {
                setLogoError('We kindly ask you to submit your business logo.');
                hasFileError = true;
            }
            if (!id_proof_File) {
                setIdProofError('We kindly ask you to submit your PAN card.');
                hasFileError = true;
            }
        } else if (step === 2) {
            if (!formData.address) newErrors.address = 'Address is required';
            if (!formData.pincode) newErrors.pincode = 'Pincode is required';
            if (!formData.city) newErrors.city = 'City is required';
            if (!formData.state) newErrors.state = 'State is required';
            if (!formData.location) newErrors.location = 'Location is required';
        } else if (step === 3) {
            if (!formData.accountNumber) newErrors.accountNumber = 'Account Number is required';
            if (!formData.ifscCode) newErrors.ifscCode = 'IFSC Code is required';
            if (!formData.bankName) newErrors.bankName = 'Bank Name is required';
            if (!formData.branchName) newErrors.branchName = 'Branch Name is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0 && !hasFileError;
    };

    const nextStep = () => {
        if (validateStep(currentStep)) {
            setIsAnimating(true);
            setTimeout(() => {
                setCurrentStep(prev => Math.min(prev + 1, 3));
                setIsAnimating(false);
            }, 300);
        }
    };

    const prevStep = () => {
        setIsAnimating(true);
        setTimeout(() => {
            setCurrentStep(prev => Math.max(prev - 1, 1));
            setIsAnimating(false);
        }, 300);
    };

    const handleFileUpload = (file: File) => {
        if (file.type.startsWith('image/')) {
            handleInputChange('panCard', file);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = async () => {
        if (validateStep(3)) {
            // console.log('Form submitted:', formData);
            // alert('Form submitted successfully!');

            const pickuplocationpayload = {
                "pickup_location": formData.location,
                "phone": +(formData.phone),
                "address": formData.address,
                // "address": "Sdf building Saltlake, Sector 3",
                "address_2": "",
                "city": formData.city,
                "state": formData.state,
                "country": "India",
                "pin_code": formData.pincode
            }

            // setisTermsModalOpen(true);

            // return
            const sellerFD = new FormData();
            sellerFD.append("GSTIN", formData?.gstin);
            sellerFD.append("PAN", formData?.pan);
            sellerFD.append("business_name", formData?.businessName);
            sellerFD.append("business_tag", formData?.businessTag);
            sellerFD.append("id_proof", id_proof_File);
            sellerFD.append("logo", logo);
            sellerFD.append("address1", formData?.address);
            sellerFD.append("pincode", formData?.pincode);
            sellerFD.append("city", formData?.city);
            sellerFD.append("state", formData?.state);
            sellerFD.append("landmark", formData?.landmark);
            sellerFD.append("account_number", formData?.accountNumber);
            sellerFD.append("ifsc_code", formData?.ifscCode);
            sellerFD.append("bank_name", formData?.bankName);
            sellerFD.append("branch_name", formData?.branchName);

            console.log(allTermsAccepted);
            if (allTermsAccepted) {
                try {
                    const pickupres = await post(`/seller/create-pickup-address`, pickuplocationpayload);
                    if (pickupres?.data?.success) {
                        const res = await post(`/seller/profile`, sellerFD);
                        if (res?.data?.success) {
                            _SUCCESS("Request submitted successfully.");
                            setSellerProfileSubmitted(true)
                            router?.push("/approval");
                        }
                    } else {

                    }
                } catch (error: any) {
                    setAllTermsAccepted(false)
                    _ERROR(error?.response?.data?.message || "")
                }
            }
            else {
                _ERROR("Please accept all Terms & Conditions")
            }
        }
    };

    const renderStep1 = () => (
        <div className="!space-y-6">
            <div className="text-center !mb-8">
                {/* <Building className="w-12 h-12 text-[var(--sk-primary-color)] mx-auto mb-4" /> */}
                <h2 className="cardhead !text-center">Business Document</h2>
                <span className="">Please provide your business documentation details</span>
            </div>

            <div className="form_wrap">
                <div className='wraper'>
                    <CommonInput
                        name='gstin'
                        label='GSTIN'
                        value={formData.gstin?.toUpperCase()}
                        onChange={(e) => handleInputChange('gstin', e.target.value)}
                        type="text"
                        error={errors.gstin}
                        errorMessage={errors.gstin}
                        requiredField
                    />
                    <CommonInput
                        name='pan'
                        label='PAN'
                        value={formData.pan?.toUpperCase()}
                        onChange={(e) => handleInputChange('pan', e.target.value)}
                        type="text"
                        error={errors.pan}
                        errorMessage={errors.pan}
                        requiredField
                    />

                </div>
            </div>
            <div className='form_wrap'>
                <div className='wraper'>
                    <CommonInput
                        name='businessName'
                        label='Business Name'
                        value={formData.businessName}
                        onChange={(e) => handleInputChange('businessName', e.target.value)}
                        type="text"
                        error={errors.businessName}
                        errorMessage={errors.businessName}
                        requiredField
                    />
                    <CommonInput
                        name='businessTag'
                        label='Business Tag'
                        value={formData.businessTag}
                        onChange={(e) => handleInputChange('businessTag', e.target.value)}
                        type="text"
                        error={errors.businessTag}
                        errorMessage={errors.businessTag}
                        requiredField
                    />
                </div>
            </div>
            <div className='form_wrap'>
                <div className='wraper'>
                    <CommonInput
                        name='phone'
                        label='Phone'
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        onKeyDown={(e: any) => checkNumber(e, e.target.value, 10)}
                        type="text"
                        error={errors.phone}
                        errorMessage={errors.phone}
                        requiredField
                    />
                </div>
            </div>

            <div className='flex w-full' style={{ gap: '0 20px' }}>
                <div className='w-full'>
                    <label className="">Business Logo</label>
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
                <div className='w-full'>
                    <label className="">PAN card</label>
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
    );

    const renderStep2 = () => (
        <div className="!space-y-6">
            <div className="text-center !mb-8">
                <h2 className="cardhead !text-center">Address Details</h2>
                <span className="">Please provide your business address information</span>
            </div>

            <div>
                <CommonTextarea
                    label='Address (Flat no, Building name, Street name)'
                    name='address'
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    error={errors.address}
                    errorMessage={errors.address}
                    requiredField
                    onBlur={(e) => validateAddress(e.target.value)}
                />
            </div>

            <div className="form_wrap">
                <div className="wraper">
                    <div className="box">
                        <CommonInput
                            name='pincode'
                            label='Pincode'
                            value={formData.pincode}
                            onChange={(e) => handleInputChange('pincode', e.target.value)}
                            type="text"
                            error={errors.pincode}
                            errorMessage={errors.pincode}
                            onKeyDown={(e) => checkNumber(e, formData.pincode, 6)}
                            requiredField
                        />
                    </div>
                    <div className="box">
                        <CommonInput
                            name='city'
                            label='City'
                            value={formData.city}
                            onChange={(e) => handleInputChange('city', e.target.value)}
                            type="text"
                            error={errors.city}
                            errorMessage={errors.city}
                            requiredField
                        />
                        {isPincode && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                            <CommonLoader />
                        </div>}
                    </div>
                </div>
            </div>

            <div className="form_wrap">
                <div className="wraper">
                    <div className="box">
                        <CommonInput
                            name='state'
                            label='State'
                            value={formData.state}
                            onChange={(e) => handleInputChange('state', e.target.value)}
                            type="text"
                            error={errors.state}
                            errorMessage={errors.state}
                            requiredField
                        />
                        {isPincode && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                            <CommonLoader />
                        </div>}
                    </div>
                    <CommonInput
                        name='location'
                        label='Location'
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        type="text"
                        error={errors.location}
                        errorMessage={errors.location}
                        requiredField
                    />
                    {/* <CommonInput
                        name='landmark'
                        label='landmark'
                        value={formData.landmark}
                        onChange={(e) => handleInputChange('landmark', e.target.value)}
                        type="text"
                        error={errors.landmark}
                        errorMessage={errors.landmark}
                    /> */}
                </div>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="!space-y-6">
            <div className="text-center !mb-8">
                <h2 className="cardhead !text-center">Bank Information</h2>
                <span className="">Please provide your banking details for transactions</span>
            </div>

            <div className="form_wrap">
                <div className="wraper">
                    <div className='box'>
                        <CommonInput
                            name='accountNumber'
                            label='Account Number'
                            value={formData.accountNumber}
                            onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                            type="text"
                            error={errors.accountNumber}
                            errorMessage={errors.accountNumber}
                            requiredField
                        />
                    </div>

                    <div className='box'>
                        <CommonInput
                            name='ifscCode'
                            label='IFSC Code'
                            value={formData.ifscCode?.toUpperCase()}
                            onChange={(e) => handleInputChange('ifscCode', e.target.value)}
                            type="text"
                            error={errors.ifscCode}
                            errorMessage={errors.ifscCode}
                            requiredField
                        />
                    </div>
                </div>
            </div>

            <div className="form_wrap">
                <div className='wraper'>
                    <div className='box'>
                        <CommonInput
                            name='bankName'
                            label='Bank Name'
                            value={formData.bankName}
                            onChange={(e) => handleInputChange('bankName', e.target.value)}
                            type="text"
                            error={errors.bankName}
                            errorMessage={errors.bankName}
                            requiredField
                        />
                        {isifscresponse && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                            <CommonLoader />
                        </div>}
                    </div>

                    <div className='box'>
                        <CommonInput
                            name='branchName'
                            label='Branch Name'
                            value={formData.branchName}
                            onChange={(e) => handleInputChange('branchName', e.target.value)}
                            type="text"
                            error={errors.branchName}
                            errorMessage={errors.branchName}
                            requiredField
                        />
                        {isifscresponse && !errors.pincode && <div className='absolute top-[22px] right-[32px] transform -translate-y-1/2'>
                            <CommonLoader />
                        </div>}
                    </div>
                </div>
            </div>
        </div>
    );





    //  get all seller agreement
    const [allAgrement, setAllAgrement] = useState<any>([]);
    const [isTermsModalOpen, setisTermsModalOpen] = useState<any>(false);
    const closeTermsModal = () => setisTermsModalOpen(false);

    const [acceptedTerms, setAcceptedTerms] = useState<Set<string>>(new Set());
    const [allTermsAccepted, setAllTermsAccepted] = useState(false)

    console.log(acceptedTerms, 'acceptedTerms')
    const [isAllSelected, setIsAllSelected] = useState(false);

    useEffect(() => {
        setIsAllSelected(acceptedTerms.size === allAgrement.length && allAgrement.length > 0);
    }, [acceptedTerms, allAgrement.length]);

    const handleTermToggle = (termId: string) => {
        const newAcceptedTerms = new Set(acceptedTerms);
        if (newAcceptedTerms.has(termId)) {
            newAcceptedTerms.delete(termId);
        } else {
            newAcceptedTerms.add(termId);
        }
        setAcceptedTerms(newAcceptedTerms);
    };

    const handleSelectAll = () => {
        if (isAllSelected) {
            setAcceptedTerms(new Set());
        } else {
            setAcceptedTerms(new Set(allAgrement.map((term: any) => term.id)));
        }
    };



    // const handleAccept = () => {
    //     if (acceptedTerms.size === allAgrement.length) {
    //         onAccept(Array.from(acceptedTerms));
    //         onClose();
    //     }
    // };

    const handleAcceptTerms = () => {
        if (acceptedTerms.size === allAgrement.length) {
            setAllTermsAccepted(true);
            setisTermsModalOpen(false);
        } else {
            _ERROR("Please accept all Terms & Conditions")
        }
    };
    useEffect(() => {
        if (allTermsAccepted === true) {
            handleSubmit()
        }
    }, [allTermsAccepted === true])


    const getSelletAgreement = async () => {
        try {
            const res = await get(`/seller-aggrement`);
            if (res?.data?.success) {
                console.log(res?.data?.data, "sjfhshjfhjfhjsdfh");
                setAllAgrement(res?.data?.data);
            }
        } catch (error: any) {

        }
    };

    useEffect(() => {
        getSelletAgreement();
    }, [])

    return (
        <>
            <div className=" bg-gradient-to-br !py-12 px-4">
                <div className="cardbox">
                    {/* Step Indicators */}
                    <div className="steps_wrapper">
                        <div className="steps">
                            {steps.map((step, index) => {
                                const Icon = step.icon;
                                const isActive = currentStep === step.number;
                                const isCompleted = currentStep > step.number;

                                return (
                                    <div
                                        key={step.number}
                                        className={`step ${isCompleted ? "completed" : ""} ${isActive ? "active" : ""}`}
                                    >
                                        <div className="icon_wrap">
                                            <Icon />
                                        </div>
                                        <p className="stepname">{step.title}</p>
                                    </div>
                                );
                            })}

                            {/* Progress Bar */}
                            <div className="progress_bar">
                                <span
                                    className="progress"
                                    style={{
                                        width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
                                    }}
                                ></span>
                            </div>
                        </div>
                    </div>

                    {/* Form Card */}
                    <div className=" rounded-2xl  overflow-hidden">
                        <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}`}>
                            <div className="p-8">
                                {currentStep === 1 && renderStep1()}
                                {currentStep === 2 && renderStep2()}
                                {currentStep === 3 && renderStep3()}
                            </div>

                            {/* Navigation */}
                            <div className=" !mt-5">
                                <div className={`flex ${currentStep === 1 ? 'justify-end' : 'justify-between'}`}>
                                    {currentStep > 1 && <button
                                        onClick={prevStep}
                                        disabled={currentStep === 1}
                                        className={`flex items-center px-6 py-2 rounded-lg transition-all duration-200 common_btn2_active`}
                                    >
                                        <ChevronLeft className="w-4 h-4 mr-2" />
                                        Previous
                                    </button>}

                                    {/* {currentStep < 3 ? (
                                        <button
                                            onClick={nextStep}
                                            className="flex items-center common_btn2 transition-all duration-200"
                                        >
                                            Next
                                            <ChevronRight className="w-4 h-4 ml-2" />
                                        </button>
                                    ) : (
                                        <>
                                            {
                                                !allTermsAccepted ? (
                                                    <button
                                                        onClick={handleSubmit}
                                                        className="flex items-center common_btn2 transition-all duration-200"
                                                    >
                                                        <Check className="w-4 h-4 mr-2" />
                                                        Submit
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => setisTermsModalOpen(true)}
                                                        className="flex items-center common_btn2 transition-all duration-200"
                                                    >
                                                        Accept Temrs
                                                    </button>
                                                )
                                            }
                                        </>
                                    )} */}
                                    {currentStep < 3 ? (
                                        <button
                                            onClick={nextStep}
                                            className="flex items-center common_btn2 transition-all duration-200"
                                        >
                                            Next
                                            <ChevronRight className="w-4 h-4 ml-2" />
                                        </button>
                                    ) : (
                                        <>
                                            {!allTermsAccepted && !sellerProfileSubmitted && (
                                                <button
                                                    onClick={() => setisTermsModalOpen(true)}
                                                    className="flex items-center common_btn2 transition-all duration-200"
                                                >
                                                    Accept Terms & Conditions
                                                </button>
                                            )}
                                        </>
                                    )}

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>







            <CommonModal open={isTermsModalOpen} onClose={closeTermsModal} title="Terms and Conditions" className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>

                {/* Header */}
                <p className="desc">Please read and accept the following terms</p>

                {/* Select All */}

                {/* Terms List */}
                <div className="max-h-96 overflow-y-auto !p-2 !space-y-4">
                    {allAgrement.map((term: any, index: any) => (
                        <div
                            key={term.id}
                            className={`!p-4 rounded-xl common_border common_bg_color transition-all duration-200 ${acceptedTerms.has(term?.id)
                                ? 'border-blue-200 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                                }`}
                            style={{
                                animationDelay: `${index * 50}ms`,
                                animation: isTermsModalOpen ? 'slideInUp 0.3s ease-out forwards' : 'none'
                            }}
                        >
                            <label className="flex !items-start !space-x-4 cursor-pointer group ">
                                <div className="!relative !flex-shrink-0 !m-1 !mr-2">
                                    <input
                                        type="checkbox"
                                        checked={acceptedTerms.has(term.id)}
                                        onChange={() => handleTermToggle(term.id)}
                                        className="sr-only"
                                    />
                                    <div className={`w-4.5 h-4.5 rounded-md common_border transition-all duration-200 flex items-center justify-center ${acceptedTerms.has(term.id)
                                        ? 'bg-[var(--sk-primary-color)] border-[var(--sk-primary-color)] scale-110'
                                        : ''
                                        }`}>
                                        {acceptedTerms.has(term.id) && <Check className="w-3 h-3 font-semibold text-white" />}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="!mb-2 transition-colors duration-200">
                                        {term.title}
                                    </p>
                                    <p className="text-gray-600 text-sm leading-relaxed ">
                                        {term.desc}
                                    </p>
                                </div>
                            </label>
                        </div>
                    ))}
                    <div className="">
                        <label className="flex items-center space-x-3 cursor-pointer group">
                            <div className="relative common_border rounded-lg  !ml-2">
                                <input
                                    type="checkbox"
                                    checked={isAllSelected}
                                    onChange={handleSelectAll}
                                    className="sr-only"
                                />
                                <div className={`w-5 h-5 rounded-lg  transition-all duration-200 flex items-center justify-center ${isAllSelected
                                    ? 'bg-[var(--sk-primary-color)]'
                                    : ''
                                    }`}>
                                    {isAllSelected && <Check className="w-4 h-4 text-white" />}
                                </div>
                            </div>
                            <span className="!ml-2">Select All Terms & Conditions</span>
                            {/* <span className="">({acceptedTerms.size}/{allAgrement.length} selected)</span> */}
                        </label>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between !p-4 border-t rounded-b-2xl">
                    <div className="text-sm text-gray-500">
                        {acceptedTerms.size === allAgrement.length ? (
                            "All terms accepted*"
                        ) : (
                            ``
                        )}
                    </div>
                    <div className="flex !space-x-3 gap-2">
                        <button
                            onClick={closeTermsModal}
                            className="common_btn2_active transition-colors duration-200 font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleAcceptTerms}
                            disabled={acceptedTerms.size !== allAgrement.length} // disable until all are checked
                            className={`flex items-center common_btn2 transition-all duration-200 ${acceptedTerms.size === allAgrement.length
                                ? ''
                                : '!cursor-not-allowed'
                                }`}
                        >
                            Accept & Submit
                        </button>
                    </div>
                </div>
            </CommonModal>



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




            <style jsx>{`
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
        </>
    );
};

export default MultiStepForm;