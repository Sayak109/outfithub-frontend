
'use client';

import React, { useEffect } from 'react'
import loginImage from '../../assets/images/signinImage.png';
import logoImg from "../../assets/images/logoImg/logo-w.png";
import { useState } from "react";
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { getPasswordChecks } from '@/lib/common';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { post, put } from '@/lib/api';
import GoogleAuthHandler from '@/lib/GoogleAuthComponent';
import GoogleAuthButton from '@/components/clientComponents/GoogleAuthButton/GoogleAuthButton';
import logoDark from "../../assets/images/logoImg/logo-b.png"
import { useThemeContext } from '@/components/adminComponents/ThemeContext';

interface RegisterFormData {
    email: string;
    password: string;
    confirm_password: string;
    first_name: string,
    last_name: string
    otp: string
}

export default function SignUp() {
    const params = useSearchParams()
    // console.log(params?.get("email"), "paramsasdfasdasdasd");
    const { theme } = useThemeContext();
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [authtype, setAuthType] = useState("");
    const [form, setForm] = useState<RegisterFormData>({
        email: '', password: '', confirm_password: "", otp: "", first_name: "", last_name: ""
    });

    useEffect(() => {
        if (params?.get("email")) {
            setForm((f: any) => ({ ...f, email: params?.get("email") }));
        }
    }, [])
    const [otp, setOtp] = useState(['', '', '', '', '', '']);

    const [timeLeft, setTimeLeft] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const { clientRegister, user, clientGoogleLogin } = useClientAuth();
    const router = useRouter();
    const handleChange = (e: any) => {
        const { name, value } = e.target;
        if (name === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (value && !emailRegex.test(value)) {
                setErrors((prev: any) => ({ ...prev, [name]: 'Please enter a valid email address.' }));
            }
        }
        setForm((f: any) => ({ ...f, [name]: value }));
        setErrors((prev: any) => ({ ...prev, [name]: '' }));
    };
    // const handleOTPChange = (e: any, index: any) => {
    //     setErrors((prev: any) => ({ ...prev, otp: '' }));
    //     const value = e.target.value;

    //     // Allow only digits or empty
    //     if (/^\d$/.test(value) || value === '') {
    //         const newOtp = [...otp];
    //         newOtp[index] = value; // Update the current index
    //         setOtp(newOtp); // Update the state

    //         // Move focus to the next input if a digit is entered
    //         if (value && index < 5) {
    //             const nextInput = document.getElementById(`otp-input-${index + 1}`);
    //             if (nextInput) { // Check if the element exists
    //                 nextInput.focus();
    //             }
    //         }
    //     }
    // };


    useEffect(() => {
        if (otp.every((digit) => digit !== '')) {
            (async () => {
                await onSubmit(form);
            })();
        }
    }, [otp]);

    const handleOTPChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        setErrors((prev: any) => ({ ...prev, otp: '' }));
        const value = e.target.value;

        // If user pastes the OTP (e.g. "123456")
        if (value.length > 1) {
            const digits = value.replace(/\D/g, '').split('').slice(0, 6); // allow only numbers, max 6
            const newOtp = [...otp];

            digits.forEach((digit, i) => {
                if (index + i < otp.length) {
                    newOtp[index + i] = digit;
                }
            });

            setOtp(newOtp);

            // Move focus to the last filled input
            const nextInput = document.getElementById(`otp-input-${Math.min(index + digits.length, otp.length - 1)}`);
            if (nextInput) nextInput.focus();
            return;
        }

        // Normal single-digit entry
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

    // const handleKeyDown = (e: any, index: any) => {
    //     // Move focus to the previous input if backspace is pressed and current input is empty
    //     if (e.key === 'Backspace' && !otp[index] && index > 0) {
    //         const nextInput = document.getElementById(`otp-input-${index + 1}`);
    //         if (nextInput) { // Check if the element exists
    //             nextInput.focus();
    //         }
    //     }
    // };


    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace') {
            if (otp[index]) {
                // Clear current box
                const newOtp = [...otp];
                newOtp[index] = '';
                setOtp(newOtp);
            } else if (index > 0) {
                // Move focus back & clear previous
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

        if (!/^\d+$/.test(pastedData)) return; // only allow digits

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


    const checks = getPasswordChecks(form.password);
    const passed = Object.values(checks).every(Boolean);

    useEffect(() => {
        if (user) {
            router.push("/");
        }
    }, [user, router]);

    const validateInput = async (step: number) => {
        const newErrors: Record<string, string> = {};
        let valid = true;

        const step1Fields: (keyof RegisterFormData)[] = ['email', 'password', 'confirm_password'];
        const step2Fields: (keyof RegisterFormData)[] = ['otp'];

        const requiredFields = step === 1 ? step1Fields : step2Fields;

        for (const field of requiredFields) {
            const value = form[field];

            if (!value || value.toString().trim() === '') {
                newErrors[field] = 'This field is required.';
                valid = false;
            } else {
                if (field === 'email') {
                    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
                        newErrors[field] = 'Invalid email address.';
                        valid = false;
                    }
                    else if (step === 1) {
                        try {
                            const paylaod = {
                                email: value
                            }
                            const res = await put("/users/check-user", paylaod);
                            console.log("res===", res);

                            const data = res.data?.data
                            if (data?.exits) {
                                newErrors[field] = "Email is already exists.";
                                valid = false;
                            }
                        } catch (error) {
                            newErrors[field] = "Failed to verify email. Try again.";
                            valid = false;
                        }
                    }
                }


                if (field === 'password') {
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

                if (field === 'confirm_password' && value !== form.password) {
                    newErrors[field] = 'Passwords do not match.';
                    valid = false;
                }
            }
        }

        setErrors(newErrors);
        return valid;
    };

    // useEffect(() => {
    //     let timer: any;
    //     if (step === 2) {
    //         setTimeLeft(60);
    //         setCanResend(false);
    //         timer = setInterval(() => {
    //             setTimeLeft((prev) => {
    //                 if (prev <= 1) {
    //                     clearInterval(timer);
    //                     setCanResend(true);
    //                     return 0;
    //                 }
    //                 return prev - 1;
    //             });
    //         }, 1000);
    //     }

    //     return () => clearInterval(timer);
    // }, [step]);

    useEffect(() => {
        if (step === 2) {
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
        }
    }, [step]);


    const onSubmit = async (data: RegisterFormData) => {
        try {
            // if (!validateInput(2)) return;
            if (otp.some((digit) => digit === '')) {
                // alert('Please enter the complete OTP');
                setErrors((prev: any) => ({ ...prev, otp: 'Please enter the complete OTP' }));
                return;
            }

            const otpNumber = parseInt(otp.join('') || "0");

            await clientRegister(data.email, data.password, otpNumber, authtype, data.first_name, data.last_name);
        } catch (error) {
            console.log(error);
        }
    };
    const sendOTP = async () => {
        try {
            if (!(await validateInput(1))) return;
            const paylaod = { "credential": form.email, "is_email": true }
            const send = await post("/otp/send", paylaod)
            _SUCCESS(`Verify the OTP sent to ${form.email}.`)
        } catch (error) {
            _ERROR("Error sending OTP.")
        }
    }

    const googleLoginHandler = async () => {
        try {
            const userData: any = await GoogleAuthHandler();
            const email = userData?.providerData?.[0]?.email;
            const providerId = userData?.providerData?.[0]?.uid;
            const displayName = userData?.providerData?.[0]?.displayName;
            if (userData) {
                await clientGoogleLogin(email, providerId, displayName);
            }
        } catch (error: any) {
            console.log(error);
        }
    }

    return (
        <section className='loginpge_sec'>
            <div className="cust_container">
                <div className="cardbox">
                    <div className="left_">
                        {/* <h2 className='heading'>YumDut</h2> */}
                        <div className="imagewrap">
                            <Image src={loginImage} width={800} height={600} alt='image' />
                        </div>
                    </div>
                    <div className='right_ common_bg_color !pb-2'>
                        <div className="form_wrap">
                            <div className="logo_wrap">
                                <Link href="/">
                                    <Image src={theme === "dark" ? logoImg : logoDark} width={300} height={200} alt="logo" />
                                </Link>
                            </div>
                            {
                                step === 1 &&
                                <form>
                                    <div className="form_group">
                                        <div>
                                            <CommonInput
                                                label='First Name'
                                                value={form.first_name}
                                                onChange={handleChange}
                                                name='first_name'
                                                type='text'
                                            />
                                        </div>
                                    </div>
                                    <div className="form_group">
                                        <div>
                                            <CommonInput
                                                label='Last Name'
                                                value={form.last_name}
                                                onChange={handleChange}
                                                name='last_name'
                                                type='text'
                                            />
                                        </div>
                                    </div>
                                    <div className="form_group">
                                        <div>
                                            <CommonInput
                                                label='Email Address'
                                                value={form.email}
                                                onChange={handleChange}
                                                name='email'
                                                type='text'
                                                error={errors.email}
                                                errorMessage={errors.email}
                                                requiredField
                                            />
                                        </div>
                                    </div>
                                    <div className="form_group relative">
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
                                        <span className="absolute right-[15px] top-[10px] cursor-pointer" onClick={() => setShowPassword(!showPassword)}>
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
                                    <div className="form_group relative">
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
                                        <span className="absolute right-[15px] top-[10px] cursor-pointer" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                            {showConfirmPassword ? (
                                                <i className="fa-solid fa-eye"></i>
                                            ) : (
                                                <i className="fa-solid fa-eye-slash"></i>
                                            )}
                                        </span>
                                    </div>
                                    <div className="btn_wrap">
                                        <button
                                            type="button"
                                            className="btn common_btn"
                                            onClick={async () => {
                                                const isValid = await validateInput(1);
                                                if (!isValid) return;
                                                setAuthType("EMAIL");
                                                await sendOTP();
                                                setStep(2);
                                            }}
                                        >
                                            Sign Up
                                        </button>
                                    </div>

                                    <div style={{ textAlign: "center", display: "block", margin: "15px 0", position: "relative", }}>
                                        <span style={{ position: "absolute", top: "50%", left: "0", transform: "translateY(-50%)", zIndex: "1", width: "100%", height: "0.5px", backgroundColor: "#818181" }}></span>
                                        <span style={{ textAlign: "center", fontSize: "85%", display: "inline-block", backgroundColor: theme === "dark" ? " var(--sk-background-color-dark)" : " var(--sk-background-color-light)", position: "relative", zIndex: "2", padding: "1px 5px" }}>OR</span>
                                    </div>

                                    <GoogleAuthButton onClick={googleLoginHandler} />
                                    <div className="flex justify-center !mt-2">
                                        <div className="text-center">
                                            <span className="text-base transition-colors">
                                                {`Already have an account?`} &nbsp;
                                                <Link href="/sign-in" className="underline text-blue-300 hover:text-blue-100">
                                                    Login
                                                </Link>
                                            </span>
                                        </div>
                                    </div>
                                    <p className='text-[10px] text-center !mt-3'>
                                        <span>{`By continuing, you agree to our `}</span>
                                        <Link href={"https://www.yumdut.com/page/terms-of-service"} target='_blank' className='!underline'>{`Terms of Service `}</Link>
                                        <span>{`and `}</span>
                                        <Link href={"https://www.yumdut.com/page/privacy-policy"} target='_blank' className='!underline'>{`Privacy Policy`}y</Link>
                                    </p>

                                </form>
                            }
                            {
                                step === 2 &&
                                // <form
                                //     onSubmit={async (e) => {
                                //         e.preventDefault();
                                //         if (!validateInput(2)) return;
                                //         await onSubmit(form);
                                //     }}
                                // >
                                //     <div className="form_group">
                                //         <CommonInput
                                //             label="OTP"
                                //             value={form.otp}
                                //             onChange={handleChange}
                                //             name="otp"
                                //             type="number"
                                //         />
                                //     </div>

                                //     <div className="btn_wrap">
                                //         {!canResend ? (
                                //             <button type="submit" className="btn common_btn">
                                //                 Verify (00:{timeLeft})
                                //             </button>
                                //         ) : (
                                //             <button
                                //                 type="button"
                                //                 className="btn common_btn"
                                //                 onClick={async () => {
                                //                     await sendOTP();
                                //                     setStep(1);
                                //                     setTimeout(() => setStep(2), 0);
                                //                 }}
                                //             >
                                //                 Resend OTP
                                //             </button>
                                //         )}
                                //     </div>
                                // </form>

                                <form onSubmit={async (e) => {
                                    e.preventDefault();
                                    // if (!validateInput(2)) return;
                                    await onSubmit(form);
                                }} className="otp_form">
                                    <div className=' text-center'>
                                        <h5 className=" font-semibold mb-4">Enter OTP</h5>
                                        <div className="otp_input_container flex  justify-center gap-4 space-x-2">
                                            {otp.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    type="tel"
                                                    maxLength={1} // Allow only one character
                                                    value={digit} // Set the value for each input
                                                    onChange={(e) => handleOTPChange(e, index)} // Handle change
                                                    onKeyDown={(e) => handleKeyDown(e, index)} // Handle key down
                                                    onPaste={(e) => handlePaste(e, index)}
                                                    id={`otp-input-${index}`} // Unique ID for each input
                                                    className="otp_input common_border rounded-md"
                                                    style={{ width: '40px', height: '40px', textAlign: 'center', fontSize: '20px' }} // Basic styling

                                                />
                                            ))}
                                        </div>
                                        {
                                            errors.otp && (
                                                <p className="error !mt-1">{errors.otp}</p>
                                            )
                                        }
                                    </div>
                                    <div className="btn_wrap">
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
                                                    setOtp(Array.from({ length: 6 }, () => ''));
                                                    setStep(1);
                                                    setTimeout(() => setStep(2), 0);
                                                }}
                                            >
                                                Resend OTP
                                            </button>
                                        )}
                                    </div>
                                </form>
                            }


                        </div>
                    </div>
                </div>
            </div>
        </section >
    );
}