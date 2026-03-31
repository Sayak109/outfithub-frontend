import { ExplorePageContent } from '@/components/ExplorePage/ExplorePage'
import { get } from '@/lib/api';
import { decryptData, safeJsonParse } from '@/lib/common';
import { Metadata } from 'next'
import React from 'react'


interface PageProps {
    params: { slug: string };
}

export async function generateMetadata({ params }: any): Promise<Metadata> {
    const { slug } = await params;

    const res = await get(`/category/${slug}`);
    const categoryMeta: any = {
        meta_title: res?.data?.data?.meta_data?.meta_title,
        meta_keyword: res?.data?.data?.meta_data?.meta_keyword,
        meta_description: res?.data?.data?.meta_data?.meta_description,
        other_meta: safeJsonParse(res?.data?.data?.meta_data?.other_meta, {}),
    };
    const raw = categoryMeta.other_meta || {};
    // console.log(categoryMeta, "params in metadata");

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
        title: categoryMeta.meta_title || defaultSeoSettings?.meta_title,
        description: categoryMeta.meta_description || defaultSeoSettings?.meta_description,
        applicationName: raw.applicationName,
        authors: raw.author ? [raw.author] : undefined, // Next.js expects array
        generator: raw.generator,
        keywords: categoryMeta.meta_keyword?.split(",")?.map((item: string) => item.trim()) || [],
        referrer: raw.referrer,
        themeColor: raw.themeColor,
        colorScheme: raw.colorScheme,
        viewport: raw.viewport,
        creator: raw.creator,
        publisher: raw.publisher,

        openGraph: raw.openGraph
            ? {
                title: raw.openGraph.title || categoryMeta.meta_title || defaultSeoSettings?.meta_title,
                description: raw.openGraph.description || categoryMeta.meta_description || defaultSeoSettings?.meta_description,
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
                title: raw.twitter.title || categoryMeta.meta_title || defaultSeoSettings?.meta_title,
                description: raw.twitter.description || categoryMeta.meta_description || defaultSeoSettings?.meta_description,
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


const CategorySlugPage = () => {
    return (
        <div>
            <ExplorePageContent />
        </div>
    )
}

export default CategorySlugPage