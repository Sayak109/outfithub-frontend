"use client";

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import SettingCard from '@/components/adminComponents/SettingCard';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { patch, post, put } from '@/lib/api';
import { decryptData, encryptData } from '@/lib/common';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { useEffect, useState } from 'react';

const GeneralSettings = () => {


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

    useEffect(() => {
        getSettingsDetails();
    }, []);


    const handleSubmit = async () => {
        const payload = encryptData({
            "title": "general-settings",
            "metadata": {
                youtubeLink,
                facebookLink,
                instragramLink,
                telegramLink,
                email,
                contact,
                address,
                playStore,
                appStore
            }
        })

        if (settingsDetails?.id) {
            try {
                const res = await patch(`/admin-settings/${settingsDetails?.id}`, { data: payload })
                if (res?.data?.success) {
                    _SUCCESS(res?.data?.message || "App settings updated successfully.")
                    getSettingsDetails();
                }
            } catch (error: any) {
                if (error?.status === 401) {
                    _ERROR("You are logged out. Please login again.");
                } else {
                    _ERROR(error?.response?.data?.message);
                }

            }
        } else {
            try {
                const res = await post('/admin-settings', { data: payload })
                if (res?.data?.success) {
                    _SUCCESS(res?.data?.message || "App settings updated successfully.")
                    getSettingsDetails();
                }
            } catch (error: any) {
                if (error?.status === 401) {
                    _ERROR("You are logged out. Please login again.");
                } else {
                    _ERROR(error?.response?.data?.message);
                }

            }
        }
    };


    return (
        <AuthGuard>
            <AdminLayout>
                <div className="">
                    <div className=" mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="mb-8">
                            <h1 className="heading">General Settings</h1>
                        </div>

                        <div className='cardbox mx-auto w-full !mt-6'>
                            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mb-8 ">
                                <SettingCard title="Contact us">
                                    <div className="!space-y-7">
                                        <CommonInput
                                            label="Address"
                                            name="address"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className='text-[16px]'
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            name='email'
                                            className='text-[16px]'
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Contact number"
                                            value={contact}
                                            onChange={(e) => setContact(e.target.value)}
                                            name='contact'
                                            className='text-[16px]'
                                            requiredField
                                        />
                                    </div>
                                </SettingCard>
                            </div>
                        </div>
                        <div className='cardbox mx-auto w-full !mt-6'>
                            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mb-8 ">
                                <SettingCard title="Social Media Links">
                                    <div className="!space-y-7">
                                        <CommonInput
                                            label="Youtube"
                                            value={youtubeLink}
                                            onChange={(e) => setYoutubeLink(e.target.value)}
                                            name='youtubeLink'
                                            className='text-[16px]'
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Facebook"
                                            value={facebookLink}
                                            onChange={(e) => setFacebookLink(e.target.value)}
                                            name='facebookLink'
                                            className='text-[16px]'
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Instragram"
                                            name="instragramLink"
                                            value={instragramLink}
                                            onChange={(e) => setInstragramLink(e.target.value)}
                                            className='text-[16px]'
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Telegram"
                                            name="telegramLink"
                                            value={telegramLink}
                                            onChange={(e) => setTelegramLink(e.target.value)}
                                            className='text-[16px]'
                                            requiredField
                                        />
                                    </div>
                                </SettingCard>
                            </div>
                        </div>

                        <div className='cardbox mx-auto w-full !mt-6'>
                            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mb-8 ">
                                <SettingCard title="App Links">
                                    <div className="!space-y-7">
                                        <CommonInput
                                            label="Google Play Store"
                                            value={playStore}
                                            onChange={(e) => setPlayStore(e.target.value)}
                                            name='playStore'
                                            className='text-[16px]'
                                            requiredField
                                        />
                                        <CommonInput
                                            label="App Store"
                                            value={appStore}
                                            onChange={(e) => setAppStore(e.target.value)}
                                            name='appStore'
                                            className='text-[16px]'
                                            requiredField
                                        />
                                    </div>
                                </SettingCard>
                            </div>
                        </div>
                        {/* Submit Button */}
                        <div className="w-full  !my-6 flex justify-end">
                            <button
                                onClick={handleSubmit}
                                className="common_btn2 font-medium !py-2 !px-6 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                            >
                                Submit
                            </button>
                        </div>
                    </div>
                </div>
            </AdminLayout>
        </AuthGuard>

    )
}

export default GeneralSettings