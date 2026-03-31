import React, { useEffect, useState } from 'react';
import { Send, Instagram, Hash, LocateIcon, MapPin, Mail } from 'lucide-react';
import Link from 'next/link';
import { get, put } from '@/lib/api';
import Image from 'next/image';
import darklogoimg from "../../../assets/images/logoImg/logo-b.png";
import whitelogoimg from "../../../assets/images/logoImg/logo-w.png";
import { useThemeContext } from '@/components/adminComponents/ThemeContext';
import { decryptData } from '@/lib/common';
import { _ERROR } from '@/lib/toastStyles';
import Gplay from "../../../assets/images/logoImg/gplay.svg"
import Apple from "../../../assets/images/logoImg/apple.svg"
import AppleWhite from "../../../assets/images/logoImg/apple-white.svg"
import FacebookWhite from "../../../assets/images/logoImg/facebookWhite.svg"
import Facebook from "../../../assets/images/logoImg/facebook.svg"
import Insta from "../../../assets/images/logoImg/intsa.svg"
import InstaWhite from "../../../assets/images/logoImg/instaWhite.svg"
import Youtube from "../../../assets/images/logoImg/youtube.svg"
import YoutubeWhite from "../../../assets/images/logoImg/youtubeWhite.svg"
import Telegram from "../../../assets/images/logoImg/telegram.svg"
import TeleGramWhite from "../../../assets/images/logoImg/telegramWhite.svg"

const ClientFooter = () => {
    const [youtubeLink, setYoutubeLink] = useState('');
    const [facebookLink, setFacebookLink] = useState('');
    const [instragramLink, setInstragramLink] = useState('');
    const [telegramLink, setTelegramLink] = useState('');


    const [email, setEmail] = useState('');
    const [contact, setContact] = useState('');
    const [address, setAddress] = useState('');

    const [playStore, setPlayStore] = useState('');
    const [appStore, setAppStore] = useState('');

    const [settingsDetails, setSettingsDetails] = useState<any>(null);
    const { theme } = useThemeContext();
    const [footerMenu, setFooterMenu] = useState<any>([]);
    const [allmenu, setAllMenu] = useState<any>([])
    const year = new Date().getFullYear();
    const fetchFooter = async () => {
        try {
            const res = await get("/menu");
            if (res?.data?.success) {
                const footerSection = res.data.data.find((item: any) => item.slug === "footer");
                if (footerSection?.sub_menu_types) {
                    setFooterMenu(footerSection.sub_menu_types);
                    const allMenus = footerSection.sub_menu_types.flatMap((section: any) => section.menu);
                    setAllMenu(allMenus);
                    console.log(allMenus, "footerMenu");
                } else {
                    setFooterMenu([]);
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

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
                setSettingsDetails(decryptedData?.find((item: any) => item?.title === "general-settings"));
                setYoutubeLink(settings?.youtubeLink);
                setFacebookLink(settings?.facebookLink);
                setInstragramLink(settings?.instragramLink);
                setTelegramLink(settings?.telegramLink);

                setEmail(settings?.email);
                setContact(settings?.contact);
                setAddress(settings?.address);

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
    console.log("youtubeLink", youtubeLink);

    useEffect(() => {
        getSettingsDetails()
        fetchFooter()
    }, [])


    return (
        <>
            <footer className="ClientFooter_wrap ">
                <div className="!w-full">



                    <div className='flex justify-center gap-2 md:gap-5 flex-wrap !mt-2 items-center !mb-2 !px-2'>
                        <div className='flex items-center flex-wrap justify-center gap-2 md:gap-4 text-[12px]'>
                            {allmenu?.length > 0 && allmenu.map((item: any) => (
                                <a
                                    href={item?.path}
                                    key={item?.id}
                                    className="text-sm common_text_color hover:!text-[#FF4500] capitalize  transition-all duration-200 inline-block"
                                >
                                    {item?.path?.split("/").pop()?.replace(/-/g, " ") ?? "Untitled"}
                                </a>
                            ))}
                        </div>
                        <span className='common_text_color hidden md:block'>{"|"}</span>
                        <div className='flex items-center gap-1 flex-wrap justify-center'>
                            <div className="flex items-center !gap-0 ">
                                <MapPin className="!h-[15px] common_text_color" />
                                <p className="text-[12px] !mb-0  common_text_color">{address}</p>
                            </div>

                            <div className="flex items-center !gap-0">
                                <Mail className="!h-[15px] common_text_color" />
                                <div className="flex flex-col">
                                    <a
                                        href={`mailto:${email}`}
                                        className="!text-[12px] !mb-0  common_text_color   hover:!text-[#FF4500] transition-colors"
                                    >
                                        {email}
                                    </a>
                                </div>
                            </div>
                        </div>
                        <span className='common_text_color hidden md:block'>{"|"}</span>
                        <div className="flex flex-wrap !gap-4 justify-center !mb-3 md:!mb-0">
                            <a
                                href={normalizeUrl(playStore)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="!border !border-gray-400 !rounded flex items-center justify-center !px-[5px] !py-[3px] gap-2 hover:!border-[#FF4500] transition"
                            >
                                <img
                                    src={Gplay.src}
                                    alt="Google Play"
                                    style={{ width: "20px", height: "20px", objectFit: "contain" }}
                                />
                                <div className="flex flex-col leading-none common_text_color">
                                    {/* <span className="text-[10px] opacity-75">GET IT ON</span> */}
                                    <span className="text-sm font-medium ">Google Play</span>
                                </div>
                            </a>
                            <a
                                href={normalizeUrl(appStore)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="!border !border-gray-400 !rounded flex items-center !px-[5px] !py-[3px] gap-2 hover:!border-[#FF4500] transition"
                            >
                                {/* <i className="fa-brands fa-apple text-2xl common_text_color text-[18px]"></i> */}
                                <img
                                    src={theme === "dark" ? AppleWhite.src : Apple.src}
                                    alt="Google Play"
                                    className='!text-white'
                                    style={{ width: "20px", height: "20px", objectFit: "contain", }}
                                />
                                <div className="flex flex-col leading-none common_text_color">
                                    {/* <span className="text-[10px] opacity-75">Download on the</span> */}
                                    <span className="text-sm font-medium">App Store</span>
                                </div>
                            </a>
                        </div>
                    </div>



                    <div className="flex items-center justify-center flex-wrap border-t common_border_color !pt-2 !px-2 gap-5 !pb-5">
                        <div className="flex !gap-3">
                            {[
                                { icon: theme === "dark" ? FacebookWhite.src : Facebook.src, link: normalizeUrl(facebookLink) },
                                { icon: theme === "dark" ? TeleGramWhite.src : Telegram.src, link: normalizeUrl(telegramLink) },
                                { icon: theme === "dark" ? InstaWhite.src : Insta.src, link: normalizeUrl(instragramLink) },
                                { icon: theme === "dark" ? YoutubeWhite.src : Youtube.src, link: normalizeUrl(youtubeLink), },
                            ].map((social, index) => (
                                <a
                                    key={index}
                                    href={social.link || "#"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="common_text_color hover:!text-[#FF4500] transition-transform duration-300 hover:!scale-110"
                                >
                                    <img src={social.icon} alt="social icon" width={"18px"} height={"18px"} />
                                </a>
                            ))}
                        </div>
                        <span className='common_text_color hidden md:block'>{"|"}</span>
                        <p className="text-sm common_text_color">© {year} All Rights Reserved</p>
                    </div>
                </div>
            </footer>
        </>
    )
}

export default ClientFooter