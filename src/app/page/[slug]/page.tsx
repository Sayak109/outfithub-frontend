import React from 'react'
import { RenderDynamicPages } from '@/components/dynamicpageComponent/page'
import { decryptData, safeJsonParse } from '@/lib/common';
import { Metadata } from 'next';


export async function generateMetadata({ params }: any): Promise<Metadata> {
    const { slug } = params;

    console.log(slug, "sygfwqeyuruyywert")
    // const res = await get(`/seller/seller-meta/${slug}`);
    // const res = await fetch(`http://192.168.1.4:5050/api/v1/page/${slug}`, {
    const res = await fetch(`https://www.yumdut.com/rest/api/v1/seller-meta/${slug}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
    });
    const data = await res?.json();
    const storefrontMeta: any = {
        meta_title: data?.data?.meta_data?.meta_title,
        meta_keyword: data?.data?.meta_data?.meta_keyword,
        meta_description: data?.data?.meta_data?.meta_description,
        other_meta: safeJsonParse(data?.data?.meta_data?.other_meta, {}),
    };
    const raw = storefrontMeta.other_meta || {};
    // console.log(storefrontMeta, "paramsinmetadatafffffffffffffff");

    // const defaultMeta = await fetch(`http://192.168.1.4:5050/api/v1/admin-settings`, {
    const defaultMeta = await fetch(`https://www.yumdut.com/rest/api/v1/admin-settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
    });
    const defaultMetaJson = await defaultMeta.json();
    const decryptedData = decryptData(defaultMetaJson.data);
    const defaultSeoSettings = decryptedData?.find((item: any) => item?.title === "seo-settings")?.metadata;
    // console.log(defaultSeoSettings, "defaultMeta")

    return {
        title: storefrontMeta.meta_title || defaultSeoSettings?.meta_title,
        description: storefrontMeta.meta_description || defaultSeoSettings?.meta_description,
        applicationName: raw.applicationName,
        authors: raw.author ? [raw.author] : undefined, // Next.js expects array
        generator: raw.generator,
        keywords: storefrontMeta.meta_keyword?.split(",")?.map((item: string) => item.trim()) || [],
        referrer: raw.referrer,
        themeColor: raw.themeColor,
        colorScheme: raw.colorScheme,
        viewport: raw.viewport,
        creator: raw.creator,
        publisher: raw.publisher,

        openGraph: raw.openGraph
            ? {
                title: raw.openGraph.title || storefrontMeta.meta_title || defaultSeoSettings?.meta_title,
                description: raw.openGraph.description || storefrontMeta.meta_description || defaultSeoSettings?.meta_description,
                url: raw.openGraph.url,
                siteName: raw.openGraph.siteName,
                images: raw.openGraph.image ? [raw.openGraph.image] : [],
                locale: raw.openGraph.locale || "en-US",
                type: raw.openGraph.type || "website",
            }
            : undefined,

        twitter: raw.twitter
            ? {
                card: raw.twitter.card || "summary_large_image",
                title: raw.twitter.title || storefrontMeta.meta_title || defaultSeoSettings?.meta_title,
                description: raw.twitter.description || storefrontMeta.meta_description || defaultSeoSettings?.meta_description,
                creator: raw.twitter.creator,
                images: raw.twitter.image ? [raw.twitter.image] : [],
            }
            : undefined,

        verification: raw.verification,
        alternates: raw.alternates,
        icons: raw.icons,
        manifest: raw.manifest,
        appleWebApp: raw.appleWebApp,
        robots: raw.robots,
        formatDetection: raw.formatDetection,
    }
}


const RenderDynamicPage = () => {
    return <RenderDynamicPages />
}

export default RenderDynamicPage