"use client";

import ClientLayout from '@/components/clientComponents/Layout/page'
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import { useClientAuth } from '@/contexts/ClientAuthContext';
import { get } from '@/lib/api';
import { formatSmartDateTime } from '@/lib/common';
import React, { useEffect, useState } from 'react';
import defaultImage from "../../../assets/images/default_product_image.png";
import { useAuth } from '@/contexts/AdminAuthContext';
import AdminLayout from '@/components/adminComponents/AdminLayout/page';
import AuthGuard from '@/components/adminComponents/AuthGuard';

const UserNotification = () => {
    const { user } = useAuth();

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


    return (
        <AuthGuard>
            <AdminLayout>
                <p className='heading !px-2'>Notification</p>
                <div className='!px-2'>
                    <div className='common_bg_color userNotificationPage !p-2 !rounded-lg max-h-[82vh] overflow-auto'>
                        {allNotifications.length > 0 ? allNotifications.map((notification: any, index: number) => (
                            <div key={index} className='!mb-2 !p-2 rounded-xl border-b border-dashed common_border_color flex gap-4 items-start !pb-2 last:border-0 last:!pb-0 cursor-pointer'>
                                <div className='!w-16 !h-16 flex-shrink-0'>
                                    <FallbackImage
                                        defaultSrc={defaultImage} src={notification.image && notification.image["0"]} height={250} width={250}
                                        className='!w-fill rounded-full object-cover'
                                    />
                                </div>
                                <div>
                                    <p className='!mb-1 font-semibold common_text_color'>{notification?.title}</p>
                                    <p className='!mb-1 text-sm '>{notification?.body}</p>
                                    <p className='!text-xs '>{formatSmartDateTime(notification?.created_at)}</p>
                                </div>
                            </div>
                        )) : (
                            <p>No notifications available.</p>
                        )}
                    </div>
                </div>
            </AdminLayout>
        </AuthGuard>

    )
}

export default UserNotification