// src/components/HomePage/HomePageClient.tsx
"use client";

import ClientStories from "@/components/clientComponents/ClientStories/page";
import RecentlyAddedProducts from "@/components/clientComponents/RecentlyAddedProducts/page";
import Trending from "@/components/clientComponents/Trending/page";
import { get } from "@/lib/api";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import ReelsView from "@/components/clientComponents/ReelsView/ReelsView2";




export default function HomePageClient({ slug }: { slug?: any }) {
    const params = useSearchParams();
    const pathname = usePathname();

    useEffect(() => {
        const applyWhiteLabelStyles = (data: any) => {
            document.documentElement.style.setProperty('--sk-primary-color', data?.primary_colour || '');
            document.documentElement.style.setProperty('--sk-secondary-color', data?.secondary_colour || '');
            document.documentElement.style.setProperty('--sk-fonts', `"${data?.font || ''}"`);
        };

        const resetWhiteLabelStyles = () => {
            document.documentElement.style.removeProperty('--sk-primary-color');
            document.documentElement.style.removeProperty('--sk-secondary-color');
            document.documentElement.style.removeProperty('--sk-fonts');
        };

        const getwhiteLabelData = async () => {
            try {
                // If pathname includes /admin or /seller, skip API call and reset styles 
                if (pathname?.includes('/admin') || pathname?.includes('/seller')) {
                    resetWhiteLabelStyles();
                    return;
                }

                const res = await get(`/customer/products/${slug}`);
                if (res?.data?.success && res?.data?.data !== null) {
                    // console.log(res?.data?.data, "white label data"); 
                    applyWhiteLabelStyles(res?.data?.data);
                }
            } catch (error: any) {
                console.log(error, "Error fetching white label details");
            }
        };

        getwhiteLabelData();
    }, [pathname]);

    // useEffect(() => {
    //     // your white label logic here
    // }, [pathname, slug]);

    return (
        <div className="cardbody_wrap">
            <div className="cardbody8">
                {pathname === "/" && <ClientStories />}
                <ReelsView userID={slug} reelID={params.get("reel")} />
            </div>
            <div className="cardbody4">
                <RecentlyAddedProducts userID={slug} />
                <Trending />
            </div>
        </div>
    );
}
