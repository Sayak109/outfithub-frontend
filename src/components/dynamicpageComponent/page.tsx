"use client";
import { get } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import React, { use, useEffect, useState } from 'react'
import parse from 'html-react-parser';
import { _ERROR } from '@/lib/toastStyles';

export const RenderDynamicPages = () => {
    const { slug } = useParams();
    const router = useRouter();
    console.log(slug, "slugdsfserfewryrefurefu")
    const [title, setTilte] = useState("");
    const [description, setDescription] = useState("");
    const [isPageNotFound, setIsPageNotFound] = useState(false);

    const getPageDetailsBySlug = async () => {
        try {
            if (slug) {
                const res = await get(`/page/${slug}`);
                if (res?.data?.success) {
                    console.log(res?.data?.data, "pagedata2");
                    if (res?.data?.data !== null) {

                    }
                    setTilte(res?.data?.data?.title);
                    setDescription(res?.data?.data?.description);
                }
            }
        } catch (error: any) {
            console.log(error)
            _ERROR(error?.response?.data?.message)
            router?.push(`/`)
            // setIsPageNotFound(true);
        }
    };

    useEffect(() => {
        if (slug) {
            getPageDetailsBySlug();
        }
    }, [slug]);

    // if (isPageNotFound) {
    //     return (
    //         <div>

    //         </div>
    //     )
    // }
    return (
        <div>
            <p className='heading'>{title}</p>
            <article className="common_text_color">
                {parse(description)}
            </article>
        </div>
    )
}
