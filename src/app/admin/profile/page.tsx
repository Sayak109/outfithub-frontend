'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import RoleGuard from '@/components/adminComponents/RoleGuard'
import AuthGuard from '@/components/adminComponents/AuthGuard';
import { useAuth } from '@/contexts/AdminAuthContext';
import { useState } from 'react';
import { patch } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import profileimg from "../../../assets/images/profile.jpg";
import ImageUploader from '@/components/adminComponents/ImageUploader';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import Image from 'next/image';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { checkNumber, getPasswordChecks, isValidatePhoneNumber, isValidEmail } from '@/lib/common';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';

export default function ProfilePage() {
    return (
        <AuthGuard>
            <RoleGuard allowedRoles={['admin', 'operator']} >
                <ProfilePageContent />
            </RoleGuard>
        </AuthGuard>
    );
}

const ProfilePageContent = () => {
    const { user, refreshUser } = useAuth();
    // if (!user) return null;

    const [editOpen, setEditOpen] = useState(false);
    const [editForm, setEditForm] = useState({
        first_name: user !== null && user.first_name || '',
        last_name: user !== null && user.last_name || '',
        email: user !== null && user.email || '',
        old_password: '',
        password: '',
        confirm_password: '',
        phone_no: user !== null && user.phone_no || '',
    });
    const [editErrors, setEditErrors] = useState<Record<string, string>>({});
    const [editLoading, setEditLoading] = useState(false);
    const [imageModalOpen, setImageModalOpen] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showOldPassword, setShowOlsPassword] = useState(false);
    const [imageFileError, setImageFileError] = useState<string>("");

    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [currentImageToCrop, setCurrentImageToCrop] = useState<string>('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const handleCropperClose = () => {
        setIsCropperOpen(false);
        setCurrentImageToCrop('');
        setPendingFile(null);
    };

    const ImageChangeHandler = (file: File, preview: any) => {
        setImageFileError("");

        if (!file) {
            setImageFile(null);
            setImagePreview(null);
            return;
        }

        if (!file?.type?.startsWith('image/')) {
            setImageFileError("Please upload a valid image file.");
            return;
        }

        if (file?.size > 1 * 1024 * 1024) {
            setImageFileError("File size must be less than 1 MB.");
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
            setImageFile(croppedFile);
            setImagePreview(previewUrl);
        };
        reader.readAsDataURL(croppedFile);

        // Reset cropper state
        setPendingFile(null);
        setCurrentImageToCrop('');
        setIsCropperOpen(false);
    };

    const handleEditOpen = () => {
        setEditForm({
            first_name: user !== null && user.first_name || '',
            last_name: user !== null && user.last_name || '',
            email: user !== null && user.email || '',
            old_password: '',
            password: '',
            confirm_password: '',
            phone_no: user !== null && user.phone_no || '',
        });
        setEditErrors({});
        setEditOpen(true);
    };
    const handleEditClose = () => setEditOpen(false);
    const handleEditChange = (e: any) => {
        const { name, value } = e.target;
        setEditForm((f) => ({ ...f, [name]: value }));
        setEditErrors((prev: any) => ({ ...prev, [name]: '' }));
    };
    const checks = getPasswordChecks(editForm.password);
    const passed = Object.values(checks).every(Boolean);
    const handleEditSubmit = async (e: any) => {
        e.preventDefault();
        const errors: any = {};
        const isChangingPassword =
            !!editForm.old_password ||
            !!editForm.password ||
            !!editForm.confirm_password;

        if (!editForm.email) {
            errors.email = 'Email is required.';
        }

        if (!isValidEmail(editForm.email)) {
            errors.email = 'Enter a valid email address.';
        }

        if (editForm.phone_no && !isValidatePhoneNumber(editForm.phone_no)) {
            errors.phone_no = "Enter a valid phone number.";
        }
        let valid = true
        if (isChangingPassword) {
            if (!editForm.old_password) {
                errors.old_password = 'Current password is required.';
            }

            if (!editForm.password) {
                errors.password = 'New password is required.';
            }

            if (!editForm.confirm_password) {
                errors.confirm_password = 'Confirm password is required.';
            } else if (editForm.password !== editForm.confirm_password) {
                errors.confirm_password = 'Passwords do not match.';
            }
            if (editForm.password) {
                if (
                    editForm.password.length < 8 ||
                    !checks.hasUpper ||
                    !checks.hasLower ||
                    !checks.hasNumber ||
                    !checks.hasSpecial
                ) {
                    valid = false;
                }
            }
        }

        if (Object.keys(errors).length > 0 || !valid) {
            setEditErrors(errors);
            return;
        }
        setEditLoading(true);
        try {
            const payload: any = {
                first_name: editForm.first_name,
                last_name: editForm.last_name,
                old_password: editForm.old_password,
                password: editForm.password,
                phone_no: editForm.phone_no,
            };
            if (editForm.email !== (user !== null && user.email)) {
                payload.email = editForm.email;
            }
            const res = await patch(`/admin/user/${user !== null && user.id}`, payload);

            if (res?.data?.success) {
                _SUCCESS('Profile updated successfully!');
                setEditOpen(false);
                await refreshUser();
            }
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Update failed');
        } finally {
            setEditLoading(false);
        }
    };

    const updateProfileImage = async () => {
        if (!imageFile) {
            _ERROR('Please select an image.');
            return;
        }
        const formData = new FormData();
        formData.append('image', imageFile);
        try {
            const res = await patch('/users/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (res?.data?.success) {
                await refreshUser();
                _SUCCESS('Profile image updated.');
                setImageModalOpen(false);
                setImageFile(null);
                setImagePreview(null);
            }
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Image update failed');
        }
    }

    return (
        <>
            <>
                <div className="dashtop_part">
                    <p className="heading">My Profile</p>
                </div>

                {/****work pending start***/}
                <div className="profilepage_wrap flex-col lg:flex-row md:flex-row sm:flex-row  !mb-1 lg:!mb-[20px] md:!mb-[20px] sm:!mb-[20px]">
                    <div className="left_wrap cardbox !mb-2 lg:!mb-[26px] md:!mb-[26px] sm:!mb-[26px] !w-full lg:!w-[30%] md:!w-[30%] sm:!w-[30%] ">
                        <div className="profile_pic">
                            {/* <Image
                                src={user !== null && user.image !== "" ? user.image : profileimg.src}
                                alt="Profile"
                                width={100}
                                height={100}
                            /> */}
                            <FallbackImage src={user !== null && user.image !== "" ? user.image : profileimg.src} defaultSrc={profileimg} height={100} width={100} />
                            < div className='addimg_btn' onClick={() => setImageModalOpen(true)}>
                                <i className="fa-solid fa-camera cursor-pointer" > </i>
                            </div>
                        </div>
                        <h2 className='name'>{user !== null && user.first_name} {user !== null && user.last_name} </h2>
                        <h5 className="designation flex justify-center items-center gap-2 relative">
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-700"></span>
                            </span>
                            {user?.role?.title
                                ? user.role.title.charAt(0).toUpperCase() + user.role.title.slice(1)
                                : "--"}
                        </h5>
                    </div>
                    <div className="right_wrap cardbox  !mb-2 lg:!mb-[26px] md:!mb-[26px] sm:!mb-[26px] !w-full lg:!w-[69%] md:!w-[69%] sm:!w-[69%] ">
                        <h4 className='cardhead'>Personal Information</h4>

                        {/* <form className="form" action=""> */}
                        <div className="form_wrap">
                            <div className="wraper">
                                <div className="box">
                                    <CommonInput
                                        label='First Name'
                                        name='first_name'
                                        value={editForm.first_name}
                                        onChange={handleEditChange}
                                        type='text'

                                    />
                                </div>
                                <div className="box">
                                    <CommonInput
                                        label='Last Name'
                                        name='last_name'
                                        value={editForm.last_name}
                                        onChange={handleEditChange}
                                        type='text'
                                    />
                                </div>
                            </div>
                            <div className="wraper">
                                <CommonInput
                                    label='Email'
                                    name='email'
                                    value={editForm.email}
                                    onChange={handleEditChange}
                                    type='text'
                                    error={editErrors.email}
                                    errorMessage={editErrors.email}
                                />

                                <CommonInput
                                    label='Phone Number'
                                    name='phone_no'
                                    value={editForm.phone_no}
                                    onChange={handleEditChange}
                                    onKeyDown={(e) => checkNumber(e, editForm.phone_no, 10)}
                                    type='text'
                                    maxLength={10}
                                    error={editErrors.phone_no}
                                    errorMessage={editErrors.phone_no}
                                />
                            </div>
                        </div>

                        {/* </form> */}
                    </div>
                </div>

                <div className="cardbox">
                    <h4 className='cardhead'>Change Password</h4>
                    <div className="form_wrap">
                        <div className='relative'>
                            <CommonInput
                                label='Current Password'
                                name='old_password'
                                value={editForm.old_password}
                                onChange={handleEditChange}
                                type={showOldPassword ? "text" : "password"}
                                error={editErrors.old_password}
                                errorMessage={editErrors.old_password}
                            />
                            <span className="absolute right-3 top-3 cursor-pointer" onClick={() => setShowOlsPassword(!showOldPassword)}>
                                {showOldPassword ? (
                                    <i className="fa-solid fa-eye"></i>
                                ) : (
                                    <i className="fa-solid fa-eye-slash"></i>
                                )}
                            </span>
                        </div>
                    </div>

                    <div className="form_wrap">
                        <div className='relative'>
                            <CommonInput
                                name="password"
                                onChange={handleEditChange}
                                label="New Password"
                                type={showPassword ? "text" : "password"}
                                value={editForm.password}
                                error={editErrors.password}
                                errorMessage={editErrors.password}
                            />
                            <span className="absolute right-3 top-3 cursor-pointer" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? (
                                    <i className="fa-solid fa-eye"></i>
                                ) : (
                                    <i className="fa-solid fa-eye-slash"></i>
                                )}
                            </span>

                            {editForm.password.length > 0 && !passed && (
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
                    </div>

                    <div className="form_wrap">
                        <div className='relative'>
                            <CommonInput
                                label='Confirm Password'
                                name='confirm_password'
                                value={editForm.confirm_password}
                                onChange={handleEditChange}
                                type={showConfirmPassword ? "text" : "password"}
                                error={editErrors.confirm_password}
                                errorMessage={editErrors.confirm_password}
                            />
                            <span className="absolute right-3 top-3 cursor-pointer" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                {showConfirmPassword ? (
                                    <i className="fa-solid fa-eye"></i>
                                ) : (
                                    <i className="fa-solid fa-eye-slash"></i>
                                )}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: "20px" }}>
                        <button className="btn common_btn" onClick={handleEditSubmit}>Update</button>
                    </div>
                </div>
            </>

            <CommonModal open={imageModalOpen} onClose={() => {
                setImageModalOpen(false);
                setImageFile(null);
                setImagePreview(null);
                setImageFileError("");
            }}
                title='Update Profile Image'
                className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'
            >
                <div>
                    <ImageUploader
                        value={imageFile}
                        preview={imagePreview}
                        onChange={(file: any | null, preview: string | null) => ImageChangeHandler(file, preview)}
                        error={imageFileError !== ""}
                        errorMessage={imageFileError}
                    />
                </div>
                < div className='flex justify-end gap-4 !mt-5' >
                    <button className="common_btn2_active" onClick={() => {
                        setImageModalOpen(false);
                        setImageFile(null);
                        setImagePreview(null);
                        setImageFileError("");
                    }}> Cancel </button>
                    < button className="common_btn2" disabled={!imageFile} onClick={updateProfileImage} > Update </button>
                </div>
            </CommonModal>


            <CommonModal open={isCropperOpen} onClose={handleCropperClose} title='Crop ID Proof' className='!w-[95%] md:!w-[80%] lg:!max-w-[550px]'>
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

        </>
    )
}
