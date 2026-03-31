'use-client'

import { put } from '@/lib/api';
import { useEffect, useState } from 'react';

export function useBlockedKeywords() {
    const [allBlockKeywords, setAllBlockKeywords] = useState<string[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchKeywords = async () => {
            try {
                const res = await put('/blocked-keywords', {
                    page: 1,
                    rowsPerPage: 100000000000000,
                });

                if (res?.data?.success) {
                    const keywords = res.data.data.Keywords?.map((item: any) => item.keyword) || [];
                    setAllBlockKeywords(keywords);
                }
            } catch (error) {
                console.error("Error fetching blocked keywords:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchKeywords();
    }, []);

    return { allBlockKeywords };
}
