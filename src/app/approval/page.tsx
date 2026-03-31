"use client";
import ApprovalRejectPageComponent from '@/components/clientComponents/ApprovalRejectPageComponent/ApprovalRejectPageComponent';
import PendingPageComponent from '@/components/clientComponents/PendingPageComponent/PendingPageComponent'
import { useClientAuth } from '@/contexts/ClientAuthContext';
import React from 'react'

const ApprovalPage = () => {
    const { user } = useClientAuth();
    return (
        <>
            {
                user?.approval_status?.title === "pending" ? <PendingPageComponent /> : user?.approval_status?.title === "rejected" ? <ApprovalRejectPageComponent /> : ""
            }
            {/* <PendingPageComponent /> */}
            {/* <ApprovalRejectPageComponent /> */}
        </>
    )
}

export default ApprovalPage