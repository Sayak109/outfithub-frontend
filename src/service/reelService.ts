"use client";

import { get, put } from "@/lib/api";

const REELS_PER_PAGE = 6;


export const fetchReels = async (page: number) => {
    let startIndex;
    let endIndex;
    let reels;
    let totalPages;

    try {
        const paylaod = {
            page: page,
            rowsPerPage: REELS_PER_PAGE,
            search: ""
        }
        const allReels = await put("/reels", paylaod);
        if (allReels?.data?.success) {
            reels = allReels?.data?.data?.Reels;
            totalPages = Math.ceil(allReels.data.data?.Total / REELS_PER_PAGE);
        }
    } catch (error) {
        console.error("Error fetching products:", error)
    }
    return {
        reels,
        currentPage: page,
        totalPages,
        hasMore: page < (totalPages ?? 0)
    };
};