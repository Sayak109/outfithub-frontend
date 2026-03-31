"use-client"

import { get } from '@/lib/api';
import { _ERROR } from '@/lib/toastStyles'
import React, { useEffect, useState } from 'react'


const Trending = () => {
    const [hashtags, setHashTsgs] = useState<any>([]);

    const fetchTags = async () => {

        try {
            const reportData = await get("/customer/reels/tags")
            setHashTsgs(reportData?.data?.data)
        } catch (error: any) {
            // _ERROR()
        }
    }
    useEffect(() => {
        fetchTags()
    }, [])

    return (
        <>
            <div className="Trending_card cardbox">
                <h4 className="cardhead">Trending</h4>

                {hashtags.map((tags: any) => (
                    <div className="Trending_box" key={tags?.id}>
                        <p className='name text-[#2B96D5]!'>#{tags?.name}</p>
                        <p className="total">
                            {tags?._count?.tags} {tags?._count?.tags === 1 ? 'post' : 'posts'}
                        </p>
                    </div>
                ))}
            </div>
        </>
    )
}

export default Trending