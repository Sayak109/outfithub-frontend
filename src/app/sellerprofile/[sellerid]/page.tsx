import SellerProfilePageComponent from '@/components/SellerProfilePageComponent/SellerProfilePageComponent'
import { decryptData, decryptId, safeJsonParse } from '@/lib/common';
import { Metadata } from 'next';


export async function generateMetadata({ params }: any): Promise<Metadata | any> {
    const { sellerid } = await params;

    const res = await fetch(`https://www.yumdut.com/rest/api/v1/seller/products/${decryptId(sellerid)}`, {
        // const res = await fetch(`http://192.168.1.4:5050/api/v1/seller/products/${decryptId(sellerid)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            "page": 1,
            "rowsPerPage": 1
        }),
        cache: "no-store",
    });

    const data = await res.json();
    console.log(data?.data?.Seller?.sellerProfile, "metasdfsdfsdfdata");

    const storefrontMeta: any = {
        meta_title: data?.data?.meta_title,
        meta_keyword: data?.data?.meta_keyword,
        meta_description: data?.data?.meta_description,
        other_meta: safeJsonParse(data?.data?.other_meta, {}),
    };

    const raw = storefrontMeta.other_meta || {};

    // const defaultMeta = await fetch(`http://192.168.1.4:5050/api/v1/admin-settings`, {
    const defaultMeta = await fetch(`https://www.yumdut.com/rest/api/v1/admin-settings`, {
        method: "GET", // ⚠️ you had "PUT", that will break it
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
    });

    const defaultMetaJson = await defaultMeta.json();
    const decryptedData = decryptData(defaultMetaJson.data);
    const defaultSeoSettings = decryptedData?.find(
        (item: any) => item?.title === "seo-settings"
    )?.metadata;

    return {
        title: data?.data?.Seller?.sellerProfile?.business_name || defaultSeoSettings?.meta_title,
        description: data?.data?.Seller?.sellerProfile?.business_name || defaultSeoSettings?.meta_description,
        applicationName: "Yumdut",
        authors: "Yumdut",
        generator: "",
        keywords: [],
        referrer: "",
        themeColor: "",
        colorScheme: "",
        viewport: "",
        creator: "",
        publisher: "",
        openGraph: {
            title: data?.data?.Seller?.sellerProfile?.business_name,
            description: data?.data?.Seller?.sellerProfile?.business_name || defaultSeoSettings?.meta_title,
            url: `https://www.yumdut.com/sellerprofile/${sellerid}`,
            siteName: `Yumdut - ${data?.data?.Seller?.sellerProfile?.business_name}`,
            images: data?.data?.Seller?.sellerProfile?.business_logo,
            locale: "en-US",
            type: "website",
        },
        twitter: {
            card: data?.data?.Seller?.sellerProfile?.business_logo,
            title: data?.data?.Seller?.sellerProfile?.business_name || defaultSeoSettings?.meta_title,
            description: data?.data?.Seller?.sellerProfile?.business_name,
            creator: "Yumdut",
            images: data?.data?.Seller?.sellerProfile?.business_logo,
        },
        verification: "",
        alternates: "",
        icons: "",
        manifest: "",
        appleWebApp: "",
        robots: "",
        formatDetection: "",
    };
}

const SellerProfilePage = () => {
    return (
        <>
            <SellerProfilePageComponent />
        </>
    )
}

export default SellerProfilePage