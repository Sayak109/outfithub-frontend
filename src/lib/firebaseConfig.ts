import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
const fireBaseApp = initializeApp(firebaseConfig);
export default fireBaseApp;

export let messaging: any;
// Check if browser supports Firebase Messaging
if (typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window) {
    messaging = getMessaging(fireBaseApp);
} else {
    console.warn("Push messaging is not supported in this browser.");
}


export const generateToken = async () => {
    const permission = await Notification.requestPermission();
    // console.log(permission, "notification permission");

    if (permission === "granted") {
        const token = await getToken(messaging, {
            vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
        });

        return token;
    }
};

export const onForegroundMessage = (callback: any) => {
    if (messaging !== undefined) {
        return onMessage(messaging, (payload) => {
            // console.log("[FCM Foreground] Notification received:", payload);
            callback(payload);
        });
    }
};