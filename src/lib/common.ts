import { put } from "./api";
import * as CryptoJS from 'crypto-js';
import DeviceDetector from "device-detector-js";

export const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};

export const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

export function formatDate(isoString?: string): string {
    if (!isoString) return "--";
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

export function formatSmartDateTime(inputDateString: string): string {
    const inputDate = new Date(inputDateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - inputDate.getTime()) / 1000);

    if (diffInSeconds < 5) return "Just now";
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;

    return formatFullDate(inputDate);
}

function formatFullDate(date: Date): string {
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'long' });
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    const daySuffix = getDaySuffix(day);

    return `${day}${daySuffix} ${month} ${year}, ${hours}:${minutes}:${seconds}`;
}

function getDaySuffix(day: number): string {
    if (day >= 11 && day <= 13) return 'th';
    switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
    }
}

export function stringToColor(str: string, time: string): string {
    const input = str + time;
    let hash = 0;

    for (let i = 0; i < input.length; i++) {
        hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    let r = (hash >> 16) & 0xff;
    let g = (hash >> 8) & 0xff;
    let b = hash & 0xff;
    const min = 60;
    const max = 200;

    r = Math.max(min, Math.min(max, r));
    g = Math.max(min, Math.min(max, g));
    b = Math.max(min, Math.min(max, b));

    const toHex = (val: number) => ('00' + val.toString(16)).slice(-2);
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export const getPasswordChecks = (pw: string) => {
    return {
        minLength: pw.length >= 8,
        hasUpper: /[A-Z]/.test(pw),
        hasLower: /[a-z]/.test(pw),
        hasNumber: /[0-9]/.test(pw),
        hasSpecial: /[^A-Za-z0-9]/.test(pw),
    };
}

export function isValidAccountFormat(account: string): boolean {
    const ACCOUNT_REGEX = /^\d{9,18}$/;
    return ACCOUNT_REGEX.test(account);
}

export function isValidGSTINFormat(gstin: string): boolean {
    const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/;
    return GSTIN_REGEX.test(gstin.toLocaleUpperCase());
}

export function isValidIFSC(ifsc: string): boolean {
    const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifsc) return false;
    const norm = ifsc.trim().toUpperCase();
    return IFSC_REGEX.test(norm);
}

export function isValidPAN(pan: string): boolean {
    const up = pan.trim().toUpperCase();
    // [PCHABGJLFT] == allowed 4th-char codes 
    const regex = /^[A-Z]{3}[PCHABGJLFT][A-Z][0-9]{4}[A-Z]$/;
    return regex.test(up);
}

export const isValidatePhoneNumber = (phone: string): boolean => {
    return /^\d{10}$/.test(phone);
};

export const checkNumber = (e: React.KeyboardEvent<HTMLInputElement>, number: string, length: number) => {
    const isControlKey = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key);
    const isNumber = /^[0-9]$/.test(e.key);
    const maxLengthReached = number.length >= length;

    if (!isNumber && !isControlKey) {
        e.preventDefault();
    }

    if (isNumber && maxLengthReached) {
        e.preventDefault();
    }
}

export const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};


export function buildBlockedKeywordMessage(matchedKeywords: string[]): string {
    if (matchedKeywords.length === 0) {
        return '';
    }

    // Wrap each keyword in quotes 
    const quoted = matchedKeywords.map(k => `"${k}"`);

    if (matchedKeywords.length === 1) {
        return `The term ${quoted[0]} is not allowed.`;
    } else if (matchedKeywords.length === 2) {
        // “x” and “y” 
        return `The terms ${quoted[0]} and ${quoted[1]} are not allowed.`;
    } else {
        // “x”, “y”, and “z” 
        const last = quoted.pop();
        return `The terms ${quoted.join(', ')}, and ${last} are not allowed.`;
    }
}

export const isValidPrice = (value: string): boolean => {
    const priceRegex = /^(?!0\d)\d*(\.\d{1,2})?$/;

    if (!value) return false;
    const num = parseFloat(value);
    if (isNaN(num) || num <= 0) return false;
    return priceRegex.test(value);
};

export const preventInvalidPriceInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(e.key)) {
        e.preventDefault();
    }
};

export const preventInvalidNumberInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const invalidChars = ['e', 'E', '+', '-', '.'];
    if (invalidChars.includes(e.key)) {
        e.preventDefault();
    }
};


export const decryptData = (data: any) => {
    if (!data || typeof data !== 'string') {
        return null;
    }
    const secretKey = process.env.NEXT_PUBLIC_DECRYPTION_KEY;

    if (!secretKey) {
        console.error("Decryption key is missing!");
        return null;
    }

    try {
        const bytes = CryptoJS.AES.decrypt(data, secretKey);
        const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

        return JSON.parse(decryptedData);
    } catch (error) {
        console.error("Decryption failed:", error);
        return null;
    }
};

export const encryptData = (data: any) => {

    if (!data) {
        return null;
    }
    const secretKey = process.env.NEXT_PUBLIC_ENCRYPTION_KEY;

    if (!secretKey) {
        console.error("Encryption key not found");
        return null;
    }

    try {
        const result = JSON.stringify(data, (key, value) =>
            typeof value === 'bigint' ? value.toString() : value,
        );



        return CryptoJS.AES.encrypt(result, secretKey).toString();
    } catch (error) {
        console.error("Encryption failed:", error);
        return null;
    }
};


export const formatLikesCount = (num: number): string => {
    if (num === null || num === undefined || isNaN(num)) return "0";
    if (num >= 1_000_000_000) {
        return (num / 1_000_000_000).toFixed(num % 1_000_000_000 === 0 ? 0 : 1) + 'B';
    }
    if (num >= 1_000_000) {
        return (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1) + 'M';
    }
    if (num >= 1_000) {
        return (num / 1_000).toFixed(num % 1_000 === 0 ? 0 : 1) + 'K';
    }
    return num.toString();
};


export const isValidHex = (hex: string) => {
    // Regular expression to match hex codes
    return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex);
};

export const getYouTubeEmbedUrl = (url: string) => {
    const videoIdMatch = url.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})/);
    return videoIdMatch ? `https://www.youtube.com/embed/${videoIdMatch[1]}` : url;
};
export const getFacebookEmbedUrl = (url: string, width: number) =>
    `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=0&width=${width}`;


export function formatIndianCurrency(amount: number | string): string {
    const num = Number(amount);
    if (isNaN(num)) return 'Invalid amount';

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(num);
}


export function timeAgo(dateString: string): string {
    const now = new Date();
    const past = new Date(dateString);
    const seconds = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (seconds < 60) return `${seconds} second${seconds !== 1 ? 's' : ''} ago`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days !== 1 ? 's' : ''} ago`;

    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks !== 1 ? 's' : ''} ago`;

    const months = Math.floor(days / 30);
    if (months < 12) return `${months} month${months !== 1 ? 's' : ''} ago`;

    const years = Math.floor(days / 365);
    return `${years} year${years !== 1 ? 's' : ''} ago`;
}


export function shiprocketFormatDate(dateStr: string): string {
    // Convert the input string into a Date object
    const date = new Date(dateStr.replace(" ", "T"));
    // Ensure proper ISO format for parsing

    // Use Intl.DateTimeFormat for full formatting
    const options: Intl.DateTimeFormatOptions = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };

    return new Intl.DateTimeFormat("en-US", options).format(date);
}
// export function debounce<F extends (...args: any[]) => void>(func: F, delay: number) {
//     let timer: ReturnType<typeof setTimeout>;
//     return (...args: Parameters<F>) => {
//         clearTimeout(timer);
//         timer = setTimeout(() => func(...args), delay);
//     };
// }

export function debounce<F extends (...args: any[]) => void>(func: F, delay: number) {
    let timer: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<F>) => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => func(...args), delay);
    };
}


export function convertToIndianNumberSystem(num: number | string): string {
    const number = Number(num);
    if (Math.abs(number) < 1_000) {
        return number.toString();
    }

    const absNum = Math.abs(number);
    let value: number;
    let suffix: string;

    if (absNum >= 1e7) {
        value = number / 1e7;
        suffix = 'Cr';
    } else if (absNum >= 1e5) {
        value = number / 1e5;
        suffix = 'L';
    } else {
        value = number / 1e3;
        suffix = 'K';
    }

    const decimalPlaces = value % 1 !== 0 ? 1 : 0;
    return value.toFixed(decimalPlaces) + suffix;
}


export function convertDateToTimestamp(
    date: string | number,
    type: 'daily' | 'weekly' | 'monthly' | 'yearly'
): number {
    if (typeof date === 'number') return date;

    switch (type) {
        case 'yearly':
            return new Date(`${date}-01-01T00:00:00`).getTime();

        case 'monthly':
            return new Date(`${date}-01T00:00:00`).getTime();

        case 'weekly':
        case 'daily':
            return new Date(date).getTime();

        default:
            return new Date(date).getTime();
    }
}

export function formatXAxisLabel(val: number | string, type: string): string {
    const date = new Date(Number(val));

    switch (type) {
        case 'daily':
            // Show hours (1 AM, 2 AM...)
            return date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                hour12: true,
            });

        case 'weekly':
            // Tue, Sep 2
            return date.toLocaleDateString('en-US', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
            });

        case 'monthly':
            // Jan, Feb, ...
            return date.toLocaleDateString('en-US', {
                month: 'short',
            });

        case 'yearly':
            // Always show the year number from timestamp
            return date.getFullYear().toString();

        default:
            // fallback full date
            return date.toDateString();
    }
}


export function formatIndianCurrency2(num: number): string {
    if (num === null || num === undefined || isNaN(num)) return "0.00";

    let formatted: string;

    if (num >= 1_00_00_000) {
        // Crores
        formatted = (num / 1_00_00_000).toFixed(2) + "Cr";
    } else if (num >= 1_00_000) {
        // Lakhs
        formatted = (num / 1_00_000).toFixed(2) + "Lac";
    } else if (num >= 1_000) {
        // Thousands
        formatted = (num / 1_000).toFixed(2) + "k";
    } else {
        formatted = num.toFixed(2);
    }

    return formatted;
}


export function safeJsonParse<T = any>(value: string | undefined | null, fallback: T = {} as T): T {
    try {
        if (!value || value === "undefined" || value === "null") return fallback;
        return JSON.parse(value);
    } catch (e) {
        console.error("Failed to parse JSON:", e, value);
        return fallback;
    }
}


interface PlatformInfo {
    isMobile: boolean;
    isAndroid: boolean;
    isIOS: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    isStandalone: boolean;
    platform: "android" | "ios" | "desktop" | null;
}

/**
 * Detects the current device/platform information.
 */
export const detectPlatform = (): PlatformInfo => {
    const detector = new DeviceDetector();
    const userAgent = navigator.userAgent;
    const device = detector.parse(userAgent);

    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;

    const osName = device.os?.name?.toLowerCase() || "";
    const deviceType = device.device?.type?.toLowerCase() || "";

    const isAndroid = osName === "android" && deviceType === "smartphone";
    const isIOS = osName === "ios" && deviceType === "smartphone";
    const isTablet = deviceType === "tablet";
    const isMobile = isAndroid || isIOS || isTablet;

    const isDesktop =
        deviceType === "desktop" ||
        ["mac", "macos", "macintosh", "windows"].includes(osName);

    let platform: "android" | "ios" | "desktop" | null = null;
    if (isAndroid) platform = "android";
    else if (isIOS) platform = "ios";
    else if (isDesktop) platform = "desktop";

    return {
        isMobile,
        isAndroid,
        isIOS,
        isTablet,
        isDesktop,
        isStandalone,
        platform,
    };
};



/**
 * Convert standard base64 to base64url (safe for URLs & paths).
 */
const base64ToBase64Url = (b64: string) =>
    b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/**
 * Convert base64url back to standard base64 (adds padding back).
 */
const base64UrlToBase64 = (b64url: string) => {
    let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4;
    if (pad === 2) b64 += "==";
    else if (pad === 3) b64 += "=";
    else if (pad === 1) b64 += "===";
    return b64;
};

const getSecretKey = (): string => {
    const key = process.env.NEXT_PUBLIC_ENCRYPTION_KEY;
    if (!key) throw new Error("Encryption key is missing in environment variables!");
    return key;
};

export const encryptId = (id: string | number): string => {
    const SECRET_KEY = getSecretKey();
    const ciphertextB64 = CryptoJS.AES.encrypt(id.toString(), SECRET_KEY).toString();
    return base64ToBase64Url(ciphertextB64); // safe for URLs
};

export const decryptId = (base64UrlCipher: string): string => {
    const SECRET_KEY = getSecretKey();
    const ciphertextB64 = base64UrlToBase64(base64UrlCipher);
    const bytes = CryptoJS.AES.decrypt(ciphertextB64, SECRET_KEY);
    const plain = bytes.toString(CryptoJS.enc.Utf8);
    return plain;
};