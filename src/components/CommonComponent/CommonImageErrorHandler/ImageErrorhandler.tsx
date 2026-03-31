'use client';

import Image from "next/image";
import { useEffect, useState } from "react";

export const FallbackImage = ({ src, defaultSrc, height, width, style, className = "", alt = "Image" }: { src: string | any, defaultSrc: any, height?: number, width?: number, style?: any, className?: string, alt?: any }) => {
    const [imgSrc, setImgSrc] = useState(src || defaultSrc);
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        if (src) {
            setImgSrc(src);
            setImageError(false);
        }
    }, [src]);


    return (
        <Image
            src={!imageError ? imgSrc : defaultSrc?.src}
            alt={alt}
            height={height}
            width={width}
            style={style}
            onError={() => {
                setImgSrc(defaultSrc);
                setImageError(true);
            }}
            className={`${className} ${imageError ? 'imgError' : ''}`}
        />
    );
};
