'use client';
import Image from 'next/image'
import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form';
import loginImage from '../../../assets/images/signinImage.png';
import logoImg from "../../../assets/images/logoImg/logo-w.png";
import { useState } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AdminAuthContext';
import Link from 'next/link';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import logoDark from "../../../assets/images/logoImg/logo-b.png"
import { useThemeContext } from '@/components/adminComponents/ThemeContext';

interface LoginFormData {
  email: string;
  password: string;
}

const Login = () => {

  const { theme } = useThemeContext();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<LoginFormData>({
    email: '', password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, user } = useAuth();
  const router = useRouter();
  const handleChange = (e: any) => {
    const { name, value } = e.target;

    if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (value && !emailRegex.test(value)) {
        setErrors((prev: any) => ({ ...prev, [name]: 'Please enter a valid email address.' }));
      }
    }
    // Always update form value
    setForm((f: any) => ({ ...f, [name]: value }));

    // Reset previous error
    setErrors((prev: any) => ({ ...prev, [name]: '' }));



  };


  useEffect(() => {
    if (user && (user.role.title === 'admin' || user.role.title === 'operator')) {
      router.push('/admin/dashboard');
    }
  }, [user, router]);


  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(form.email, form.password);
    } catch (error) {
      console.log(error);
    }
  };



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
          <div className='right_ common_bg_color'>
            <div className="form_wrap">
              <div className="logo_wrap">
                <Image src={theme === "dark" ? logoImg : logoDark} width={300} height={200} alt='logo' />
              </div>

              <p className='text'>Welcome back !!!</p>
              <h2 className='font-bold'>Log In</h2>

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
                    />
                  </div>
                  {/* {errors.email && (
                    <p className="error">{errors.email}</p>
                  )} */}
                </div>
                <div className="form_group relative">
                  <CommonInput
                    name="password"
                    onChange={handleChange}
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    className='!text-white'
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

                  {/* {errors.password && (
                    <p className="error">{errors.password}</p>
                  )} */}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "end", marginTop: "-10px" }}>
                  <div className="text-right">
                    <Link href="/admin/forgot-password">
                      <span className="text-base !text-[#2B96D5] transition-colors">
                        Forgot password?
                      </span>
                    </Link>
                  </div>
                </div>
                <div className="btn_wrap">
                  {/* <button type="submit" className="btn common_btn"> 
                    Sign In 
                  </button> */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn common_btn"
                  >
                    {loading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Signing in...
                      </div>
                    ) : (
                      'Sign In'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Login