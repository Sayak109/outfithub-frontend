'use client';


import React, { useEffect, useState } from 'react'
import profileimg from "../../../assets/images/profile.jpg";
import Image from 'next/image';
import Link from 'next/link';
import ClientSidebar from '../ClientSidebar/ClientSidebar';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import darklogoimg from "../../../assets/images/logoImg/logo-b.png";
import whitelogoimg from "../../../assets/images/logoImg/logo-w.png";
import { useThemeContext } from "@/components/adminComponents/ThemeContext";
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import CropperModal from '@/components/CommonComponent/ImageGallery/CropperModal';
import { Bell, LogOut, MapPin, Store, UserPen } from 'lucide-react';
import { decryptData } from '@/lib/common';
import { get } from '@/lib/api';
import verify from "../../../assets/images/bottomTab/verify.webp";
import sellericon from "../../../assets/images/bottomTab/seller.png";
import defaultImage from "../../../assets/images/default_product_image.png";
import { usePathname, useRouter } from 'next/navigation';
import ThemeToggleMObile from '../ThemeToggleMObile';



const ClientHeader = () => {
    const { theme, toggleTheme } = useThemeContext();
    const { clientLogout, user, sellerDetails, sellerProfile } = useClientAuth();
    const [mounted, setMounted] = useState(false);
    const router = useRouter();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const pathname = usePathname();

    // console.log(user, "user in header")
    useEffect(() => {
        setMounted(true);
    }, []);

    // useEffect(() => {
    //     setDropdownOpen(false);
    // }, [pathname]);


    const getInitials = () => {
        return `${user?.first_name?.[0] || 'U'}${user?.last_name?.[0] || 'U'}`;
    };

    useEffect(() => {
        if (user?.role?.title === "seller") {
            sellerProfile();
        }
    }, [user]);

    const [allNotifications, setAllNotifications] = useState<any>([]);
    const getNotification = async () => {
        try {
            const res = await get(`/notification/in-app`);
            if (res?.data?.success) {
                console.log(res?.data?.data, "sjfhshjfhjf22hjsdfh");
                setAllNotifications(res?.data?.data);
            }
        } catch (error) {
            console.log(error, "error while fetching notification");
        }
    }

    useEffect(() => {
        if (user !== null && user !== undefined) {
            getNotification();
        }
    }, [user]);

    // useEffect(() => {
    //     if
    // }, [])



    if (!mounted) {
        return null;
    };



    return (
        <>
            <div className="clientHeader_wrap">
                <div className="leftwrap">
                    <Link href={"/"} className="logo">
                        <Image
                            src={theme === "dark" ? whitelogoimg : darklogoimg}
                            width={150}
                            height={150}
                            alt="logo"
                        />
                    </Link>
                </div>
                <div className='rightwrap'>
                    <div className='myNotificationbutton'>
                        {user !== null &&
                            <button className='notification_btn btn clientNotification_btn' onClick={() => router.push('/notifications')}>
                                <Bell />
                                <span className='dot'></span>
                            </button>
                        }

                        {/* <Link href={'yumdut://product/mother-nature-hydro-boost-body-lotion'}>
                            appbutton
                        </Link> */}

                        {/* <div className='notificationdrop_box shadow-lg !common_border'>
                            <div className="notificationSubDropBox">
                                <ul className=''>
                                    {allNotifications.length > 0 ? allNotifications?.slice(0, 4).map((notification: any, index: number) => (
                                        <li key={index} className={``}>
                                            <Link href={notification.link ? notification.link : "#"}>
                                                <div className='left'>
                                                    <div className='imagewrap'></div>
                                                    <FallbackImage
                                                        defaultSrc={defaultImage} src={notification.image ? notification.image["0"] : profileimg} height={250} width={250}
                                                        className='!h-[34px] !w-[34px] rounded-full object-cover'
                                                    />
                                                </div>
                                                <div className='right text-wrap'>
                                                    <p className='!mb-0 text-[13px] font-bold common_text_color'>{notification.title}</p>
                                                    <p className='!text-wrap !mb-0 text-[12px]'>{notification.body}</p>
                                                </div>
                                            </Link>
                                        </li>
                                    )) : (
                                        <li className='noNotification'>
                                            <p>No Notification</p>
                                        </li>
                                    )}
                                </ul>
                                <div className='viewallbtn shadow-lg text-[14px] border-t common_border_color'>
                                    <Link href={"/notifications"}>View All</Link>
                                </div>
                            </div>
                        </div> */}
                    </div>


                    {
                        user === null ?
                            <div className='flex items-center gap-2'>
                                <Link href={'/sign-in'} className="">Login</Link>
                                {/* <span className="">/</span>
                                    <Link href={'/sign-up'} className="">Register</Link> */}
                            </div>
                            :
                            <>
                                <div className='myprofilebutton cursor-pointer' onClick={() => setDropdownOpen(!dropdownOpen)}>
                                    <div className='imagewrap flex'>
                                        {
                                            user?.image === "" || user?.image === null || user?.image === undefined ? (
                                                <div className="w-full h-full bg-[var(--sk-secondary-color)] flex items-center text-[12px] justify-center text-white font-medium rounded-full">
                                                    {getInitials()}
                                                </div>
                                            ) : (
                                                <Image src={user?.image} className='img-fluid' width={100} height={100} alt='profile' />
                                            )
                                        }
                                    </div>
                                    <span className='hidden lg:block'>
                                        {`${user.first_name} ${user.last_name}`}
                                    </span>
                                    {dropdownOpen && (
                                        <div className='profiledrop_box shadow-lg !common_border'>
                                            <ul>
                                                <li><Link href={"/profile"}><UserPen className='h-5 w-5' />My Profile</Link></li>
                                                <li><Link href={"/address"} className='flex justify-between'><MapPin className='h-5 w-5' />My Addres</Link></li>
                                                {user?.role?.title === "buyer" && <li> <Link href={"/seller-registration"} className='flex justify-between'><Store className='h-5 w-5' />Become a Seller</Link></li>}


                                                {user?.role?.title === "seller" &&
                                                    <li>
                                                        <Link
                                                            href={(user?.approval_status?.title === "pending" || user?.approval_status?.title === "rejected") ? "/approval" : (user?.approval_status?.title === "approved") ? "/seller/catalogue" : ""}
                                                            className='flex justify-between'>
                                                            <Store className='h-5 w-5' />
                                                            {sellerDetails && sellerDetails.sellerProfile.business_name}
                                                            {user?.approval_status?.title === "approved" && <Image src={verify} className="rightIcon !h-[18px] !w-[18px] " width={150} height={150} alt="icon" />}
                                                        </Link>
                                                    </li>
                                                }

                                                <li onClick={() => clientLogout()}><Link href={"#"}><LogOut className='h-5 w-5' />Log Out</Link></li>
                                            </ul>
                                        </div>

                                    )}

                                </div>
                                {/* <ThemeToggleMObile toggleTheme={toggleTheme} /> */}
                            </>
                    }
                </div>
            </div >

            <ClientSidebar />



        </>
    )
}

export default ClientHeader