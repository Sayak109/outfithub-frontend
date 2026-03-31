'use client';

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import { useRouter, useParams } from 'next/navigation';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { useEffect, useState } from 'react';
import { post, get, patch, put } from '@/lib/api';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { buildBlockedKeywordMessage, getPasswordChecks, isValidatePhoneNumber } from '@/lib/common';
import { useBlockedKeywords } from '@/hooks/useBlockedKeywords';

type Props = {
    userId?: string;
    Role?: string;
};

export const UserFormDetailsComponent = ({ userId, Role }: Props) => {
    type FormFields = {
        first_name: string;
        last_name: string;
        email: string;
        password: string;
        confirm_password: string;
        phone_no: string;
    };
    const router = useRouter();
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState<FormFields>({
        first_name: '', last_name: '', email: '', password: '', confirm_password: '', phone_no: '',
    });
    const [user, setUser] = useState<any>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { allBlockKeywords } = useBlockedKeywords();

    const isEditMode = userId !== 'new';
    const actualRole = Role === "operator" ? "operator" : "buyer"
    const roleTitle = Role ? Role.charAt(0).toUpperCase() + Role.slice(1) : 'Buyer';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const sanitizedValue = name === 'phone_no'
            ? value.replace(/[^0-9]/g, '')
            : value;
        setErrors(prev => ({ ...prev, [name]: '' }));
        const trimmedInput = sanitizedValue.trim().toLowerCase();
        const matchedKeywords =
            allBlockKeywords?.filter((keyword: any) =>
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
        setForm(f => ({ ...f, [name]: sanitizedValue }));
    };

    const validateStep = () => {
        const requiredFields: Record<number, (keyof FormFields)[]> = {
            1: ['first_name', 'last_name', 'email', 'phone_no']
        };

        const newErrors: Record<string, string> = {};
        let valid = true;
        const stepFields = requiredFields[1];

        for (const field of stepFields) {
            const value = form[field];

            if (!value) {
                newErrors[field] = 'This field is required.';
                valid = false;
            } else {
                if (field === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
                    newErrors[field] = 'Invalid email address.';
                    valid = false;
                }
                if (field === 'phone_no' && value && !isValidatePhoneNumber(value)) {
                    newErrors[field] = "Enter a valid phone number.";
                    valid = false;
                }
            }
        }

        const shouldValidatePassword =
            !isEditMode || form.password !== '' || form.confirm_password !== '';

        if (shouldValidatePassword) {
            if (!form.password) {
                newErrors.password = 'Password is required.';
                valid = false;
            } else if (
                form.password.length < 8 ||
                !checks.hasUpper ||
                !checks.hasLower ||
                !checks.hasNumber ||
                !checks.hasSpecial
            ) {
                valid = false;
            }

            if (!form.confirm_password) {
                newErrors.confirm_password = 'Confirm password is required.';
                valid = false;
            } else if (form.password !== form.confirm_password) {
                newErrors.confirm_password = 'Confirm password does not match.';
                valid = false;
            }
        }

        setErrors(newErrors);
        return valid;
    };

    const getUserData = async () => {
        setLoading(true);
        try {
            const response = await get(`/admin/user/${userId}`);
            const usr = response?.data?.data;
            setUser(usr);
            setForm({
                first_name: usr.first_name || '',
                last_name: usr.last_name || '',
                email: usr.email || '',
                password: '',
                confirm_password: '',
                phone_no: usr.phone_no || ''
            });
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
    }, [isEditMode, userId]);


    const handleSubmit = async () => {
        if (!validateStep()) return;
        setLoading(true);
        try {
            const userPaylaod = {
                first_name: form.first_name,
                last_name: form.last_name,
                email: form.email,
                password: form.password,
                phone_no: form.phone_no,
                approval_status_id: 2,
                role_id: Role === "operator" ? 2 : 4,
            }
            const res1 = await post('/admin/user', userPaylaod);
            setForm({
                first_name: '',
                last_name: '',
                email: '',
                password: '',
                confirm_password: '',
                phone_no: ''
            });
            setErrors({})
            _SUCCESS(`New ${roleTitle} created successfully.`)
            router.push(`/admin/${actualRole}`)
        } catch (err: any) {
            _ERROR(err.response.data.message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e: any) => {
        if (!validateStep()) return;
        setLoading(true);
        e.preventDefault();
        setErrors({});
        try {
            const userPayload = {
                first_name: form.first_name,
                last_name: form.last_name,
                phone_no: form.phone_no,
                password: form.password,
                confirm_password: form.confirm_password,
                ...(user.email !== form.email && { email: form.email })
            };
            await patch(`/admin/user/${userId}`, userPayload);
            getUserData();
            _SUCCESS(`${roleTitle} updated successfully!`);
            router.push(`/admin/${actualRole}`)
        } catch (err: any) {
            _ERROR(err?.response?.data?.message || 'Update failed');
        } finally {
            setLoading(false);
        }
    };

    const checks = getPasswordChecks(form.password);
    const passed = Object.values(checks).every(Boolean);

    return (
        <>
            <AdminLayout>
                <div className="cardbox">
                    <h2 className='cardhead'>{`${roleTitle} Information`}</h2>
                    <div>
                        <div className="form_wrap">
                            <div className='wraper'>
                                <CommonInput
                                    name="first_name"
                                    label="First Name"
                                    type='text'
                                    onChange={handleChange}
                                    value={form.first_name}
                                    className=''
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
                                    maxLength={10}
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
                                    <span className="flex justify-end cursor-pointer absolute right-4 top-4" onClick={() => setShowPassword(!showPassword)}>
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
                                    <span className="flex justify-end absolute right-4 top-4" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                        {showConfirmPassword ? (
                                            <i className="fa-solid fa-eye"></i>
                                        ) : (
                                            <i className="fa-solid fa-eye-slash"></i>
                                        )}
                                    </span>
                                </div>

                            </div>
                        </div>
                        <div className=' flex justify-end !mt-2'>
                            <button className='common_btn2' onClick={!isEditMode ? handleSubmit : handleUpdate}>
                                {!isEditMode ? "Submit" : "Update"}
                            </button>
                        </div>
                    </div>
                </div>
            </AdminLayout>
        </>
    )
}
