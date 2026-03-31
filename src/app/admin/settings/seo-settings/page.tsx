"use client";
import AdminLayout from '@/components/adminComponents/AdminLayout/page'
import AuthGuard from '@/components/adminComponents/AuthGuard'
import SettingCard from '@/components/adminComponents/SettingCard';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import CommonTextarea from '@/components/CommonComponent/CommonTextArea/CommonTextArea';
import { patch, post, put } from '@/lib/api';
import { decryptData, encryptData } from '@/lib/common';
import { _ERROR, _SUCCESS } from '@/lib/toastStyles';
import React, { useEffect, useState } from 'react'

const AdminSeoSettings = () => {
    interface MetaDetails {
        meta_title: string;
        meta_keyword: string;
        meta_description: string;
    };

    const [metaDetails, setMetaDetails] = useState<MetaDetails>({
        meta_title: 'Yumdut',
        meta_keyword: 'Yumdut',
        meta_description: 'Yumdut',
    })
    const [metaTitleError, setMetaTitleError] = useState('');
    const [metaKeywordError, setMetaKeywordError] = useState('');
    const [metaDescriptionError, setMetaDescriptionError] = useState('');


    const [settingsDetails, setSettingsDetails] = useState<any>(null);

    const getSettingsDetails = async () => {
        try {
            const res = await put('/admin-settings')
            if (res?.data?.success) {
                const decryptedData = decryptData(res?.data?.data);
                const settings = decryptedData?.find((item: any) => item?.title === "seo-settings")?.metadata;
                console.log(settings, "decryptedData")
                setSettingsDetails(decryptedData?.find((item: any) => item?.title === "seo-settings"));
                setMetaDetails({
                    meta_title: settings?.meta_title || 'Yumdut',
                    meta_keyword: settings?.meta_keyword || 'Yumdut',
                    meta_description: settings?.meta_description || 'Yumdut',
                })
                // setShiprocketEmail(settings?.shipRocketEmail);
                // setShiprocketPassword(settings?.shipRocketPassword);
                // setShiprocketPassword('*'.repeat(settings?.shipRocketPassword?.length))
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
            "title": "seo-settings",
            "metadata": {
                "meta_title": metaDetails.meta_title,
                "meta_description": metaDetails.meta_description,
                "meta_keyword": metaDetails.meta_keyword,
            }
        })

        if (settingsDetails?.id) {
            try {
                const res = await patch(`/admin-settings/${settingsDetails?.id}`, { data: payload })
                if (res?.data?.success) {
                    _SUCCESS(res?.data?.message || "SEO settings updated successfully.")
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
                    _SUCCESS(res?.data?.message || "SEO settings updated successfully.")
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
        <>
            <AuthGuard>
                <AdminLayout>
                    {/* <div className=" mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="mb-8">
                            <h1 className="heading">SEO Setting</h1>
                        </div>
                    </div> */}
                    <div className='cardbox mx-auto w-full !mt-6'>
                        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6 mb-8 ">
                            <SettingCard title="SEO Setting">
                                <div className="!space-y-7">
                                    <CommonInput
                                        name='metatitle'
                                        label='Meta Title'
                                        value={metaDetails.meta_title}
                                        onChange={(e) => setMetaDetails({ ...metaDetails, meta_title: e.target.value })}
                                        type="text"
                                        error={metaTitleError !== ""}
                                        errorMessage={metaTitleError}
                                        inputClass='!rounded-lg common_text_color '
                                        // className='!my-3'
                                        requiredField
                                    />

                                    <CommonTextarea
                                        name='metakeyWord'
                                        label='Meta Keyword (Comma separated)'
                                        value={metaDetails?.meta_keyword}
                                        onChange={(e) => setMetaDetails({ ...metaDetails, meta_keyword: e.target.value })}
                                        className='!mt-3 !rounded-lg'
                                        rows={4}
                                        error={metaDescriptionError !== ""}
                                        errorMessage={metaDescriptionError}
                                        textAreaClass='!rounded-lg'
                                        requiredField
                                    />
                                    <CommonTextarea
                                        name='metadescription'
                                        label='Meta Description'
                                        value={metaDetails?.meta_description}
                                        onChange={(e) => setMetaDetails({ ...metaDetails, meta_description: e.target.value })}
                                        className='!rounded-lg'
                                        rows={4}
                                        error={metaKeywordError !== ""}
                                        errorMessage={metaKeywordError}
                                        textAreaClass='!rounded-lg'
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
                </AdminLayout>
            </AuthGuard>
        </>
    )
}

export default AdminSeoSettings