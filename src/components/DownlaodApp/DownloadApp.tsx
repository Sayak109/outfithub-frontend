"use client";

import React, { useState, useEffect } from 'react';
import { Download, Smartphone, Star, Users, Shield, Zap, ChevronDown, Play, Menu, X, Sun, Moon } from 'lucide-react';
import Image from 'next/image';
import Gplay from "../../assets/images/google-play-2.png"
import Apple from "../../assets/images/logoImg/apple.svg"
import AppleWhite from "../../assets/images/logoImg/apple-white.svg"
import splashImage from "../../assets/images/splash-screen-image.jpeg"
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { put } from '@/lib/api';
import { _ERROR } from '@/lib/toastStyles';
import { decryptData } from '@/lib/common';

const DownlaodApp = () => {
    const [isDarkMode, setIsDarkMode] = useState(true);

    const [playStore, setPlayStore] = useState('');
    const [appStore, setAppStore] = useState('');

    const { theme } = useThemeContext();

    const normalizeUrl = (url: string) => {
        if (!url) return "#";
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            return "https://" + url;
        }
        return url;
    };

    const getSettingsDetails = async () => {
        try {
            const res = await put('/admin-settings')
            if (res?.data?.success) {
                const decryptedData = decryptData(res?.data?.data);
                const settings = decryptedData?.find((item: any) => item?.title === "general-settings")?.metadata;

                setPlayStore(settings?.playStore);
                setAppStore(settings?.appStore);
            }
        } catch (error: any) {
            if (error?.status === 401) {
                _ERROR("You are logged out. Please login again.");
            } else {
                _ERROR(error?.response?.data?.message);
            }
        }
    }

    useEffect(() => {
        getSettingsDetails()
    }, [])


    return (
        <div className={`cardbox transition-all duration-500 md:!mt-10`}>

            {/* Hero Section */}
            <section className="md:!pt-24 !pb-10 !px-4 sm:!px-6 lg:!px-8">
                <div className="!mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="text-center lg:text-left">
                            <div className="animate-fade-in-up">
                                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold !mb-6 leading-tight">
                                    Meet{' '}
                                    <span className="bg-[var(--sk-primary-color)] from-[var(--sk-primary-color)] via-[var(--sk-primary-color)]/90 to-[var(--sk-secondary-color)] bg-clip-text text-transparent">
                                        Yumdut
                                    </span>
                                </h1>
                                <p className={`text-xl sm:text-2xl !mb-8 leading-relaxed`}>
                                    The revolutionary app that transforms the way you connect, share, and experience digital life.
                                </p>
                            </div>

                            {/* Download Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start !mb-8">
                                <a
                                    href={normalizeUrl(appStore)}
                                    className={`group ${isDarkMode ? 'bg-black hover:bg-gray-900' : 'bg-gray-900 hover:bg-black'} text-white !px-8 !py-1 !pb-3 rounded-2xl flex items-center justify-center gap-3 !space-x-3 transition-all duration-300 transform hover:scale-105 shadow-2xl`}
                                >
                                    <Image
                                        src={theme === "dark" ? AppleWhite.src : Apple.src}
                                        alt="apple-store"
                                        className='!text-white'
                                        style={{ width: "40px", height: "40px", objectFit: "contain", }}
                                        height={400}
                                        width={400}
                                    />
                                    <div className="text-left !mt-3">
                                        <div className="text-sm text-gray-300">Download on the</div>
                                        <div className="text-lg font-semibold">App Store</div>
                                    </div>
                                </a>

                                <a
                                    href={normalizeUrl(playStore)}
                                    className={`group ${isDarkMode ? 'bg-black hover:bg-gray-900' : 'bg-gray-900 hover:bg-black'} text-white !px-8 !py-1 !pb-3 rounded-2xl flex items-center justify-center gap-3 !space-x-3 transition-all duration-300 transform hover:scale-105 shadow-2xl`}
                                >
                                    <Image
                                        src={Gplay.src}
                                        alt="google-store"
                                        className='!text-white'
                                        style={{ width: "40px", height: "40px", objectFit: "contain", }}
                                        height={400}
                                        width={400}
                                    />
                                    <div className="text-left !mt-3">
                                        <div className="text-sm text-gray-300">Get it on</div>
                                        <div className="text-lg font-semibold">Google Play</div>
                                    </div>
                                </a>
                            </div>
                        </div>

                        {/* Phone Mockup */}
                        <div className="relative flex justify-center">
                            <div className="relative">
                                <div className={`w-[190px] h-[384px] ${isDarkMode ? 'bg-black' : 'bg-gray-800'} rounded-[3rem] !p-2 shadow-2xl transform rotate-12 hover:rotate-0 transition-transform duration-700`}>
                                    <div className="w-full h-full bg-gradient-to-br from-orange-500 via-orange-400 to-blue-500 rounded-[2.5rem] flex items-center justify-center relative overflow-hidden">
                                        {/* <div className="absolute inset-0 bg-black/20"></div>
                                        <Smartphone className="w-20 h-20 text-white/80 z-10" />
                                        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-black/30 rounded-full"></div>
                                        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-black/30 rounded-full"></div> */}
                                        <Image src={splashImage} height={200} width={200} className='object-contain' alt='demo-image' />
                                    </div>
                                </div>

                                {/* Floating Elements */}
                                <div className="absolute -top-4 -left-4 w-12 h-12 bg-orange-500 rounded-full animate-pulse shadow-lg"></div>
                                <div className="absolute -bottom-4 -right-4 w-8 h-8 bg-blue-500 rounded-full animate-bounce shadow-lg"></div>
                                <div className="absolute top-1/2 -right-8 w-6 h-6 bg-orange-400 rounded-full animate-ping shadow-lg"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <style jsx global>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        
        html {
          scroll-behavior: smooth;
        }
      `}</style>
        </div>
    );
}

export default DownlaodApp