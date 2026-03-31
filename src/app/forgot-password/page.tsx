'use client';

import { Suspense, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AdminAuthContext';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { post } from '@/lib/api';
import toast from 'react-hot-toast';
import { toastStyles } from '@/lib/toastStyles';
import loginImage from '../../assets/images/signinImage.png';
import logoImg from "../../assets/images/logoImg/logo-w.png";
import { decryptData, getPasswordChecks } from '@/lib/common';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import logoDark from "../../assets/images/logoImg/logo-b.png"
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
interface ForgotPasswordFormData {
    email: string;
}

import React from 'react'

const ForgotPasswordPage = () => {
    return (
        <Suspense fallback={"loading...."}>
            <ForgotPasswordComponent />
        </Suspense>
    )
}

export default ForgotPasswordPage

function ForgotPasswordComponent() {
    const router = useRouter();
    const { theme } = useThemeContext();

    const { forgotPassword, loading, user } = useClientAuth();
    const [email, setEmail] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [showPass, setShowPass] = useState<boolean>(false)
    const [buttonDisabled, setButtonDisabled] = useState(false);
    const [passwordDetails, setPasswordDetails] = useState({
        token: '',
        newPassword: '',
        confirmPassword: '',
    });
    const searchParams = useSearchParams();
    const decryptedEmail = searchParams.get("email");
    const queryEmail = decryptData(decryptedEmail);

    const passwordOnChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordDetails((prev) => ({ ...prev, [name]: value }));

        setPasswordError((prevErrors) => ({
            ...prevErrors,
            [`${name}Error`]: ''
        }));
    };

    useEffect(() => {
        if (queryEmail) {
            setEmail(queryEmail);
            forgotPassword(queryEmail).then(() => setIsSubmitted(true));
        }
    }, [queryEmail]);

    const [passwordError, setPasswordError] = useState({
        tokenError: "",
        newPasswordError: "",
        confirmPasswordError: "",
    });

    const checks = getPasswordChecks(passwordDetails.newPassword);
    const passed = Object.values(checks).every(Boolean);

    const resetPasswordSubmit = async () => {
        setButtonDisabled(true);

        const { token, newPassword, confirmPassword } = passwordDetails;
        const errors: any = {};
        if (!token.trim()) {
            errors.tokenError = 'Code is required';
        }
        if (!newPassword.trim()) {
            errors.newPasswordError = 'Password is required';
        }
        if (!confirmPassword.trim()) {
            errors.confirmPasswordError = 'Confirm password is required';
        }
        if (
            newPassword.trim() &&
            confirmPassword.trim() &&
            newPassword !== confirmPassword
        ) {
            errors.confirmPasswordError = 'Passwords do not match';
        }
        if (
            newPassword.length < 8 ||
            !checks.hasUpper ||
            !checks.hasLower ||
            !checks.hasNumber ||
            !checks.hasSpecial
        ) {
            setButtonDisabled(false);
            return;
        }
        if (Object.keys(errors).length > 0) {
            setPasswordError(errors);
            setButtonDisabled(false);
            return;
        }
        try {
            const payload = {
                token,
                new_password: newPassword,
            };
            const res = await post('/auth/reset-password', payload, {
                withCredentials: true,
            });

            const data = res.data;
            if (data.success) {
                toast.success("Password reset successfully!", toastStyles.success);
                router.push("/sign-in")
            } else {
                toast.error(data.message || "Something went wrong.", toastStyles.error);
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Something went wrong.", toastStyles.success);
        } finally {
            setButtonDisabled(false);
        }
    };

    useEffect(() => {
        if (user && !queryEmail) {
            router?.push("/");
        }
    }, [user, router]);

    const {
        register,
        handleSubmit,
        // formState: { errors },
    } = useForm<ForgotPasswordFormData>({
        defaultValues: { email: '' },
    });

    const [error, setErrors] = useState<{ email?: string }>({});
    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setEmail(value);

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (value && !emailRegex.test(value)) {
            setErrors(prev => ({ ...prev, email: 'Please enter a valid email address.' }));
        } else {
            setErrors(prev => ({ ...prev, email: undefined }));
        }
    };
    const onEmailSubmit = async (data: ForgotPasswordFormData) => {
        try {
            // const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
            // if (email && !emailPattern.test(email)) {
            //     toast.error("Invalid email address", toastStyles.error);
            //     return;
            // }
            await forgotPassword(email);
            setIsSubmitted(true);
        } catch (error) {
            console.log(error);
        }
    };

    if (!isSubmitted) {
        return (
            <section className='loginpge_sec' >
                <div className="cust_container" >
                    <div className="cardbox" >
                        <div className="left_" >
                            {/* <h2 className='heading' > YumDut </h2> */}
                            <div className="imagewrap" >
                                <Image src={loginImage} width={800} height={600} alt='image' />
                            </div>
                        </div>
                        <div className='right_ common_bg_color' >
                            <div className="form_wrap" >
                                <div className="logo_wrap" >
                                    <Image src={theme === "dark" ? logoImg : logoDark} width={300} height={200} alt='logo' />
                                </div>
                                <p className='text' > {`Enter your email address and we'll send you a link to reset your password`
                                } </p>
                                <h2 className=''> Forgot Password </h2>
                                <form onSubmit={handleSubmit(onEmailSubmit)} >
                                    <div className="form_group" >
                                        <CommonInput
                                            label='Email Address'
                                            name='email'
                                            type="text"
                                            value={email}
                                            onChange={handleEmailChange}
                                            error={error.email}
                                            errorMessage={error.email}
                                        />
                                    </div>

                                    <div className="btn_wrap" >
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="btn common_btn"
                                        >
                                            {
                                                loading ? (
                                                    <span className="flex items-center justify-center" >
                                                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"> </span>
                                                        Sending...
                                                    </span>
                                                ) : (
                                                    'Send Reset Link'
                                                )
                                            }
                                        </button>
                                    </div>
                                    <div className="text-center backtologin_btn">
                                        <Link
                                            href="/sign-in"
                                            className=" !text-[#2B96D5] transition-colors inline-flex items-center"
                                        >
                                            Back to Login
                                        </Link>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (isSubmitted) {
        return (
            <section className='loginpge_sec' >
                <div className="cust_container" >
                    <div className="cardbox" >
                        <div className="left_" >
                            {/* <h2 className='heading' > YumDut </h2> */}
                            <div className="imagewrap" >
                                <Image src={loginImage} width={800} height={600} alt='image' />
                            </div>
                        </div>
                        <div className='right_ common_bg_color' >
                            <div className="form_wrap" >
                                <div className="logo_wrap" >
                                    <Image src={theme === "dark" ? logoImg : logoDark} width={300} height={200} alt='logo' />
                                </div>

                                {/* <p className='text' > Forgot Password?</p> */}
                                <h2 className='font-bold' > Create a new password </h2>

                                <form onSubmit={handleSubmit(resetPasswordSubmit)} >
                                    <div className="form_group" >
                                        <CommonInput
                                            label='Code'
                                            name='token'
                                            type="text"
                                            onChange={passwordOnChangeHandler}
                                            value={passwordDetails.token}
                                            error={passwordError?.tokenError}
                                            errorMessage={passwordError?.tokenError}
                                        />
                                    </div>

                                    <div className="form_group" >
                                        <div style={{ position: "relative" }}>
                                            <CommonInput
                                                label='Password'
                                                name='newPassword'
                                                type={showPass ? 'text' : 'password'}
                                                onChange={passwordOnChangeHandler}
                                                value={passwordDetails.newPassword}
                                                error={passwordError?.newPasswordError}
                                                errorMessage={passwordError?.newPasswordError}
                                            />
                                            <span className="btn eye_btn" onClick={() => setShowPass(!showPass)}>
                                                {
                                                    showPass ? (
                                                        <i className="fa-solid fa-eye" > </i>
                                                    ) : (
                                                        <i className="fa-solid fa-eye-slash" />
                                                    )}
                                            </span>
                                        </div>
                                        {
                                            passwordDetails.newPassword.length > 0 && !passed && (
                                                <ul className="mt-2 space-y-1 text-sm" >
                                                    {
                                                        Object.entries({
                                                            "At least 8 characters": checks.minLength,
                                                            "One uppercase letter": checks.hasUpper,
                                                            "One lowercase letter": checks.hasLower,
                                                            "One number": checks.hasNumber,
                                                            "One special character": checks.hasSpecial,
                                                        }).map(([label, ok]) => (
                                                            <li key={label} className="flex items-center" >
                                                                <span className={ok ? 'success' : 'error'} >
                                                                    {ok ? '✔' : '✖'}
                                                                </span>
                                                                <span className={`${ok ? 'success' : 'error'} ml-2`} >
                                                                    {label}
                                                                </span>
                                                            </li>
                                                        ))
                                                    }
                                                </ul>
                                            )}
                                    </div>
                                    <div className="form_group" >
                                        <div style={{ position: "relative" }}>
                                            <CommonInput
                                                label='Confirm Password'
                                                name='confirmPassword'
                                                type={showPass ? 'text' : 'password'}
                                                onChange={passwordOnChangeHandler}
                                                value={passwordDetails.confirmPassword}
                                                error={passwordError?.confirmPasswordError}
                                                errorMessage={passwordError?.confirmPasswordError}
                                            />
                                            <span className="btn eye_btn" onClick={() => setShowPass(!showPass)}>
                                                {
                                                    showPass ? (
                                                        <i className="fa-solid fa-eye" > </i>
                                                    ) : (
                                                        <i className="fa-solid fa-eye-slash" />
                                                    )}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="btn_wrap" >
                                        <button
                                            type="submit"
                                            onClick={resetPasswordSubmit}
                                            disabled={buttonDisabled}
                                            className="btn common_btn"
                                        >
                                            {
                                                buttonDisabled ? (
                                                    <span className="flex items-center justify-center" >
                                                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"> </span>
                                                        Succsess...
                                                    </span>
                                                ) : (
                                                    'Submit'
                                                )}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }
} 