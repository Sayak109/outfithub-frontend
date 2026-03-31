'use client';

import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form';
import loginImage from '../../assets/images/signinImage.png';
import logoImg from "../../assets/images/logoImg/logo-w.png";
import { useState } from "react";
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/contexts/AdminAuthContext';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import GoogleAuthButton from '@/components/clientComponents/GoogleAuthButton/GoogleAuthButton';
import GoogleAuthHandler from '@/lib/GoogleAuthComponent';
import { AxiosError } from 'axios';
import logoDark from "../../assets/images/logoImg/logo-b.png"
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { put } from '@/lib/api';

interface LoginFormData {
    email: string;
    password: string;
}

// const res = await put("/users/check-user", paylaod);

export default function Login() {

    const { theme } = useThemeContext();
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [form, setForm] = useState<LoginFormData>({
        email: '', password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const { clientLogin, user, clientGoogleLogin } = useClientAuth();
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

    useEffect(() => {
        if (user) {
            router.push("/");
        }
    }, [user, router]);


    const onSubmit = async (data: LoginFormData) => {
        try {
            const paylaod = {
                email: form?.email
            }
            const res = await put("/users/check-user", paylaod);
            if (res?.data?.success) {
                if (!res?.data?.data?.exits) {
                    router?.push("/sign-up?email=" + form?.email);
                } else {
                    await clientLogin(data.email, data.password);
                }
            }
        } catch (error) {
            console.log(error);
        }
    };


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
    };


    // check user is exist or not 
    // const checkExistUser = async () => {
    //     const paylaod = {
    //         email: form?.email
    //     }
    //     try {
    //         const res = await put("/users/check-user", paylaod);
    //         if (res?.data?.success) {
    //             if (!res?.data?.data?.exits) {
    //                 router?.push("/sign-up?email=" + form?.email);
    //             }
    //         }
    //     } catch (error) {

    //     }
    // }

    return (
        <section className='loginpge_sec'>
            <div className="cust_container">
                <div className="cardbox">
                    <div className="left_">
                        {/* <h2 className='heading'>YumDut</h2> */}
                        <div className="imagewrap ">
                            <Image src={loginImage} width={800} height={600} alt='image' />
                        </div>
                    </div>
                    <div className='right_ common_bg_color !pb-5'>
                        <div className="form_wrap ">
                            <div className="logo_wrap">
                                <Link href="/">
                                    <Image src={theme === "dark" ? logoImg : logoDark} width={300} height={200} alt="logo" />
                                </Link>
                            </div>
                            <h3 className='text-center'>{`Welcome back 👋`}</h3>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                onSubmit(form);
                            }}>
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
                                        // onBlur={checkExistUser}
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
                                    />
                                    <span className="absolute right-3 top-3 cursor-pointer" onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? (
                                            <i className="fa-solid fa-eye"></i>
                                        ) : (
                                            <i className="fa-solid fa-eye-slash"></i>
                                        )}
                                    </span>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "end", marginTop: "-10px" }}>
                                    <div className="text-right">
                                        <Link href="/forgot-password">
                                            <span className="text-base !text-[#2B96D5] transition-colors">
                                                Forgot password?
                                            </span>
                                        </Link>
                                    </div>
                                </div>

                                <div className="btn_wrap">
                                    <button
                                        type="submit"
                                        className="btn common_btn"
                                    >
                                        Login
                                    </button>
                                </div>
                            </form>
                            <div style={{ textAlign: "center", display: "block", margin: "15px 0", position: "relative", }}>
                                <span style={{ position: "absolute", top: "50%", left: "0", transform: "translateY(-50%)", zIndex: "1", width: "100%", height: "0.5px", backgroundColor: "#818181" }}></span>
                                <span style={{ textAlign: "center", fontSize: "85%", display: "inline-block", backgroundColor: theme === "dark" ? " var(--sk-background-color-dark)" : " var(--sk-background-color-light)", color: theme === "dark" ? "#fff" : "#000", position: "relative", zIndex: "2", padding: "1px 5px" }}>OR</span>
                            </div>

                            <GoogleAuthButton onClick={googleLoginHandler} />
                            <div className="flex justify-center">
                                <div className="text-center">
                                    <span className="text-base transition-colors">
                                        {`Don't have an account?`} &nbsp;
                                        <Link href="/sign-up" className="underline text-blue-300 hover:text-blue-100">
                                            Sign Up
                                        </Link>
                                    </span>
                                </div>
                            </div>
                            <p className='text-[10px] text-center'>
                                <span>{`By continuing, you agree to our `}</span>
                                <Link href={"https://www.yumdut.com/page/terms-of-service"} target='_blank' className='!underline'>{`Terms of Service `}</Link>
                                <span>{`and `}</span>
                                <Link href={"https://www.yumdut.com/page/privacy-policy"} target='_blank' className='!underline'>{`Privacy Policy`}y</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
