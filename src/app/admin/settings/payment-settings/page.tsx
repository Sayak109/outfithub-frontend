"use client";

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import SettingCard from '@/components/adminComponents/SettingCard';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { patch, post, put } from '@/lib/api';
import { decryptData, encryptData } from '@/lib/common';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import { useEffect, useState } from 'react';

const PaymentSettings = () => {


    const [razorpayid, setRazorpayId] = useState('');
    const [razorpaysecretkey, setRazorpaySecretKey] = useState('');

    const [settingsDetails, setSettingsDetails] = useState<any>(null);
    const getSettingsDetails = async () => {
        try {
            const res = await put('/admin-settings')
            if (res?.data?.success) {
                const decryptedData = decryptData(res?.data?.data);
                const settings = decryptedData?.find((item: any) => item?.title === "payment-settings")?.metadata;
                setSettingsDetails(decryptedData?.find((item: any) => item?.title === "payment-settings"));
                setRazorpayId(settings?.razorpayid);
                setRazorpaySecretKey(settings?.razorpaysecretkey);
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
            "title": "payment-settings",
            "metadata": {
                razorpayid,
                razorpaysecretkey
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
                        {/* Header */}
                        <div className="mb-8">
                            <h1 className="heading">Payment Setting</h1>
                        </div>

                        <div className='cardbox mx-auto w-full !mt-6'>
                            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mb-8 ">
                                <SettingCard title="Razor Payment Setting">
                                    <div className="!space-y-7">
                                        <CommonInput
                                            label="Razorpay Key Id"
                                            value={razorpayid}
                                            onChange={(e) => setRazorpayId(e.target.value)}
                                            name='razorpayid'
                                            className='text-[16px]'
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Razorpay Key Secret"
                                            name="razorpaysecretkey"
                                            value={razorpaysecretkey}
                                            onChange={(e) => setRazorpaySecretKey(e.target.value)}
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

export default PaymentSettings