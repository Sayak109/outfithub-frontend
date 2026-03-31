"use client";

import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import AuthGuard from '@/components/adminComponents/AuthGuard';
import SettingCard from '@/components/adminComponents/SettingCard';
import TextAreaField from '@/components/adminComponents/TextAreaField';
import ToggleSetting from '@/components/adminComponents/ToggleSetting';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import useAppSettings from '@/hooks/useAppSettings';
import { patch, post, put } from '@/lib/api';
import { decryptData, encryptData, preventInvalidNumberInput } from '@/lib/common';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import React, { useEffect, useState } from 'react'


export interface AppSettingsState {
    // Zegocloud Settings
    zegocloudAppId: string;
    zegocloudAppSignIn: string;

    // App Settings
    privacyPolicyLink: string;
    privacyPolicyText: string;

    // Feature Toggles
    addProductRequest: boolean;
    updateProductRequest: boolean;
    fakeData: boolean;

    // Charges
    cancelOrderCharges: string;
    adminCommissionCharges: string;

    // Firebase
    firebasePrivateKey: string;

    // Resend API
    resendApiKey: string;
}



const AppSettings = () => {

    const [zegocloudAppId, setZegocloudAppId] = useState("")
    const [zegocloudAppSignIn, setZegocloudAppSignIn] = useState("")
    const [privacyPolicyLink, setPrivacyPolicyLink] = useState("")
    const [privacyPolicyText, setPrivacyPolicyText] = useState("")
    const [addProductRequest, setAddProductRequest] = useState(true)
    const [updateProductRequest, setUpdateProductRequest] = useState(true)
    const [fakeData, setFakeData] = useState(true)
    const [cancelOrderCharges, setCancelOrderCharges] = useState("")
    const [adminCommissionCharges, setAdminCommissionCharges] = useState("")
    const [firebasePrivateKey, setFirebasePrivateKey] = useState("")
    const [resendApiKey, setResendApiKey] = useState("")

    const [settingsDetails, setSettingsDetails] = useState<any>(null);

    const getSettingsDetails = async () => {
        try {
            const res = await put('/admin-settings')
            if (res?.data?.success) {
                const decryptedData = decryptData(res?.data?.data);
                const settings = decryptedData?.find((item: any) => item?.title === "app-settings")?.metadata;
                setSettingsDetails(decryptedData?.find((item: any) => item?.title === "app-settings"));
                setZegocloudAppId(settings?.zegocloudAppId);
                setZegocloudAppSignIn(settings?.zegocloudAppSignIn);
                setPrivacyPolicyLink(settings?.privacyPolicyLink);
                setPrivacyPolicyText(settings?.privacyPolicyText);
                setAddProductRequest(settings?.addProductRequest);
                setUpdateProductRequest(settings?.updateProductRequest);
                setFakeData(settings?.fakeData);
                setCancelOrderCharges(settings?.cancelOrderCharges);
                setAdminCommissionCharges(settings?.adminCommissionCharges);
                setFirebasePrivateKey(settings?.firebasePrivateKey);
                setResendApiKey(settings?.resendApiKey);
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
    }, [])

    const handleSubmit = async () => {
        const payload = encryptData({
            "title": "app-settings",
            "metadata": {
                zegocloudAppId,
                zegocloudAppSignIn,
                privacyPolicyLink,
                privacyPolicyText,
                addProductRequest,
                updateProductRequest,
                fakeData,
                cancelOrderCharges,
                adminCommissionCharges,
                firebasePrivateKey,
                resendApiKey
            }
        });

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
                            <h1 className="heading">App Setting</h1>
                        </div>

                        {/* Settings Grid */}
                        <div className='cardbox mx-auto w-full !mt-7'>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 ">
                                {/* Zegocloud Setting */}
                                <SettingCard title="Zego Cloud Setting">
                                    <div className="!space-y-7">
                                        <CommonInput
                                            label="Zego Cloud App Id"
                                            value={zegocloudAppId}
                                            onChange={(e) => setZegocloudAppId(e.target.value)}
                                            name='zegocloudAppId'
                                            className=' '
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Zego Cloud App Sign"
                                            name="zegocloudAppSignIn"
                                            value={zegocloudAppSignIn}
                                            onChange={(e) => setZegocloudAppSignIn(e.target.value)}
                                            className=' '
                                            requiredField
                                        />
                                    </div>
                                </SettingCard>

                                {/* App Setting */}
                                <SettingCard title="App Setting">
                                    <div className="!space-y-7">
                                        <CommonInput
                                            label="Privacy Policy Link ( redirect user to this link in app )"
                                            name="privacyPolicyLink"
                                            type="url"
                                            value={privacyPolicyLink}
                                            onChange={(e) => setPrivacyPolicyLink(e.target.value)}
                                            className=' '
                                            requiredField
                                        />
                                        <CommonInput
                                            label="Privacy Policy Text"
                                            name="privacyPolicyText"
                                            value={privacyPolicyText}
                                            onChange={(e) => setPrivacyPolicyText(e.target.value)}
                                            className=' '
                                            requiredField
                                        />
                                    </div>
                                </SettingCard>

                                {/* Add Product Request */}
                                <SettingCard title="Auto approve add product request">
                                    <ToggleSetting
                                        title="Add Product Request"
                                        description="New product request enable/disable for seller"
                                        enabled={addProductRequest}
                                        onToggle={(newValue: boolean) => setAddProductRequest(newValue)}
                                        id="addProductRequest"
                                    />
                                </SettingCard>

                                {/* Update Product Request */}
                                <SettingCard title="Auto approve update product request">
                                    <ToggleSetting
                                        title="Update Product Request"
                                        description="Enable/disable product request update for seller"
                                        enabled={updateProductRequest}
                                        onToggle={(newValue: boolean) => setUpdateProductRequest(newValue)}
                                        id="updateProductRequest"
                                    />
                                </SettingCard>

                                {/* Charges Setting */}
                                <SettingCard title="Charges Setting">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <CommonInput
                                            label="Cancel Order Charges (%)"
                                            name="cancelOrderCharges"
                                            type="number"
                                            value={cancelOrderCharges}
                                            onChange={(e) => setCancelOrderCharges(e.target.value)}
                                            className=' '
                                            onKeyDown={preventInvalidNumberInput}
                                        />
                                        <CommonInput
                                            label="Admin Commission Charges (%)"
                                            name="adminCommissionCharges"
                                            type="number"
                                            value={adminCommissionCharges}
                                            onChange={(e: any) => setAdminCommissionCharges(e.target.value)}
                                            className=' '
                                            onKeyDown={preventInvalidNumberInput}
                                        />
                                    </div>
                                </SettingCard>

                                {/* Fake Data */}
                                {/* <SettingCard title="Fake Data">
                                    <ToggleSetting
                                        title="Fake Data"
                                        description="Disable/Enable fake data in app"
                                        enabled={fakeData}
                                        onToggle={(newValue: boolean) => setFakeData(newValue)}
                                        id="fakeData"
                                    />
                                </SettingCard> */}

                                {/* Firebase Notification Setting */}
                                <SettingCard title="Firebase Notification Setting" className="lg:col-span-2">
                                    <TextAreaField
                                        label="Private Key JSON ( To handle firebase push notification )"
                                        id="firebasePrivateKey"
                                        value={firebasePrivateKey}
                                        onChange={(newVal: string) => setFirebasePrivateKey(newVal)}
                                        rows={8}
                                    />
                                </SettingCard>

                                {/* Resend API Setting */}
                                {/* <SettingCard title="Resend API Setting" className="lg:col-span-2">
                                    <CommonInput
                                        label="Resend Api Key"
                                        name="resendApiKey"
                                        value={resendApiKey}
                                        onChange={(e) => setResendApiKey(e.target.value)}
                                    />
                                </SettingCard> */}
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
                </div>
            </AdminLayout>
        </AuthGuard>

    )
}

export default AppSettings