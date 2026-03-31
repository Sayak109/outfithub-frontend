"use client";

import { useState } from 'react';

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

export default function useAppSettings() {
    const [settings, setSettings] = useState<AppSettingsState>({
        zegocloudAppId: '1020120525',
        zegocloudAppSignIn: '9f9fa6eecfa85e90acfd3539b00df27f962936da0eee0af506826dce69cbd5',
        privacyPolicyLink: 'https://www.termsfeed.com/live/32b9804-21c9-4d63-b903-c9b110a553ad',
        privacyPolicyText: 'Privacy Policy Text',
        addProductRequest: true,
        updateProductRequest: true,
        fakeData: true,
        cancelOrderCharges: '20',
        adminCommissionCharges: '50',
        firebasePrivateKey: `{"type":"service_account","project_id":"era-shop-cf3c0","private_key_id":"a09321daa7c0b8a6ee6bf401d64a8398c2f8e8420","private_key":"-----BEGIN PRIVATE KEY-----\\nMiIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCMNIkU3axcms9Prz7m5rhVSy6pLETQXXV0tsowv4hRZSKr7rbxclMiQRS\\ndNcT8pbmrdLooDbIOPJONK40pJmKhJVpztrKZu7kdJy40d4zf/zC/64rm5dS4Uw+KPOG+SyrZtTcTKSzrPK8nl LqPdyWy7WRHezz2wLP 6QmVU8dtyDOYQV\\nbP2tlMnpDP/JFzxKGQ4Ou0haCtUg2fV4tnIE4OyCxfCAplQGOTIhzDyzFRYDbsPlr504bkJfOfGiYOLyX26myORgDr7aymhPogkC\\nM9F7l3xdTuZUu042QNpIPIstdxwUg7vHKUdrlJUTZQ3cOBsP/UhdHqtm2ewxr'nrvR(UkMfQRS\\nNJES0KOU1UIZvQKBgQDMdVuxZlFO5dCxWzjBvnh82LxRer/T8lQov0G5dC9uAluoNoXVUg5l.AL9/3CbAoNjxbweoufjJuchfpHj +XtnkXcCoz"}`,
        resendApiKey: 'RESEND API KEY',
    });

    const updateSetting = <K extends keyof AppSettingsState>(
        key: K,
        value: AppSettingsState[K]
    ) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const handleSubmit = () => {
        console.log('Submitting settings:', settings);
        // Here you would typically send the data to your backend
        alert('Settings saved successfully!');
    };

    return { settings, updateSetting, handleSubmit };
}