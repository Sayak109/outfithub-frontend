"use client";

import Image from 'next/image'
import React, { AnyActionArg, useCallback, useEffect, useRef, useState } from 'react'
import profileImg from '../../../assets/images/profile1.jpg';
import { _ERROR } from '@/lib/toastStyles';
import { get, patch, put } from '@/lib/api';
import { encryptData, encryptId, formatLikesCount, formatSmartDateTime, timeAgo } from '@/lib/common';
import { useRouter } from 'next/navigation';
import { useVideoPlayback } from '@/hooks/useVideoPlayback';
import { Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import linkIcon from '../../../assets/images/Icon/link.png'
import whatsappIcon from '../../../assets/images/Icon/whatsapp.png'

import { Pagination, Navigation, Mousewheel } from 'swiper/modules';

import profileImg1 from '../../../assets/images/profile1.jpg';
import profileImg2 from '../../../assets/images/profile2.jpg';
import profileImg3 from '../../../assets/images/profile3.jpg';
import profileImg4 from '../../../assets/images/profile4.jpg';
import profileImg5 from '../../../assets/images/profile5.jpg';
import profileImg6 from '../../../assets/images/profile6.jpg';
import profileImg7 from '../../../assets/images/profile6.jpg';
import CommonModal from '@/components/CommonComponent/CommonModal/CommonModal';
import { FallbackImage } from '@/components/CommonComponent/CommonImageErrorHandler/ImageErrorhandler';
import CommonInput from '@/components/CommonComponent/CommonInput/CommonInput';
import { useClientAuth } from '@/contexts/ClientAuthContext';
// import defaultImage from '../../../assets/images/default_product_image.png';
import defaultImage from '../../../assets/images/profile.jpg';
import defaultProductImage from "../../../../src/assets/images/default_product_image.png";
import ReelDescription from '@/components/CommonComponent/ReadMore/readmore';
import ReadMore from '@/components/CommonComponent/ReadMore/readmore';
import CustomTooltip from '@/components/CommonComponent/CommonTooltip/CommonTooltip';

const REELS_PER_PAGE = 5;
const ReelsView = ({ userID, reelID }: any) => {
    console.log(reelID, "reelID");

    const { user } = useClientAuth();
    const router = useRouter();

    const [data, setData] = useState<any[]>([]);
    console.log(data, "sfsdffsdfwerwerw")
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [userInteracted, setUserInteracted] = useState(false);
    // useEffect(() => {
    //     const reels = document.querySelectorAll('.reel-item');

    //     const observer = new IntersectionObserver(
    //         (entries) => {
    //             entries.forEach((entry, index) => {
    //                 if (entry.isIntersecting) {
    //                     const idx = Number((entry.target as any).dataset.index);
    //                     setActiveIndex(idx);
    //                 }
    //             });
    //         },
    //         { threshold: 0.5 }
    //     );

    //     reels.forEach((el) => observer.observe(el));
    //     return () => observer.disconnect();
    // }, []);

    // observe which reel is most visible and set activeIndex
    useEffect(() => {
        if (!data || data.length === 0) return;

        // use a fine-grained threshold so intersectionRatio is reported
        const thresholds = Array.from({ length: 101 }, (_, i) => i / 100);
        const observer = new IntersectionObserver((entries) => {
            let bestIdx: number | null = null;
            let maxRatio = 0;

            entries.forEach((entry) => {
                const idx = Number((entry.target as HTMLElement).dataset.index);
                if (entry.intersectionRatio > maxRatio) {
                    maxRatio = entry.intersectionRatio;
                    bestIdx = idx;
                }
            });

            // only update if there is a different best index
            if (bestIdx !== null && bestIdx !== activeIndex) {
                setActiveIndex(bestIdx);
            }
        }, { threshold: thresholds, root: null });

        const els = document.querySelectorAll('.reel-item');
        els.forEach(el => observer.observe(el));

        return () => observer.disconnect();
    }, [data]); // run after data finishes loading/rendering


    // useEffect(() => {
    //     // play/pause native <video> elements
    //     videoRefs.current.forEach((video: HTMLVideoElement | null, index: number) => {
    //         if (!video) return;
    //         if (index === activeIndex) {
    //             // Ensure muted so browsers allow autoplay
    //             try { video.muted = true; } catch (e) { }
    //             const p = video.play();
    //             if (p && typeof p.catch === 'function') {
    //                 p.catch(err => {
    //                     // Autoplay blocked or other issue — log for debugging
    //                     console.warn('Auto-play failed for video index', index, err);
    //                 });
    //             }
    //         } else {
    //             try { video.pause(); } catch (e) { }
    //         }
    //     });

    //     // control YouTube / iframe players via postMessage where supported
    //     iframeRefs.current.forEach((iframe: HTMLIFrameElement | null, index: number) => {
    //         if (!iframe?.contentWindow) return;
    //         try {
    //             if (index === activeIndex) {
    //                 // mute first then play
    //                 iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'mute', args: [] }), '*');
    //                 iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
    //             } else {
    //                 iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
    //             }
    //         } catch (e) {
    //             // postMessage may fail for some providers — that's fine, just ignore
    //             console.warn('iframe control failed', e);
    //         }
    //     });
    // }, [activeIndex]);


    useEffect(() => {
        videoRefs.current.forEach((video: HTMLVideoElement | null, index: number) => {
            if (!video) return;

            if (index === activeIndex) {
                // Only allow unmuted playback if the user already interacted
                video.muted = !userInteracted;
                video.play().catch(err => console.warn("Auto play failed", err));
            } else {
                video.pause();
            }
        });

        iframeRefs.current.forEach((iframe: HTMLIFrameElement | null, index: number) => {
            if (!iframe?.contentWindow) return;
            if (index === activeIndex) {
                iframe.contentWindow.postMessage(
                    JSON.stringify({
                        event: "command",
                        func: userInteracted ? "unMute" : "mute"
                    }),
                    "*"
                );
                iframe.contentWindow.postMessage(
                    JSON.stringify({
                        event: "command",
                        func: "playVideo"
                    }),
                    "*"
                );
            } else {
                iframe.contentWindow.postMessage(
                    JSON.stringify({
                        event: "command",
                        func: "pauseVideo"
                    }),
                    "*"
                );
            }
        });
    }, [activeIndex, userInteracted]);


    const videoRefs = useRef<any>([]);
    const iframeRefs = useRef<any>([]);

    useEffect(() => {
        videoRefs.current.forEach((video: any, index: any) => {
            if (video) {
                if (index === activeIndex) {
                    video.play().catch(() => { });
                } else {
                    video.pause();
                }
            }
        });

        iframeRefs.current.forEach((iframe: any, index: any) => {
            if (iframe && index !== activeIndex) {
                iframe.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
            }
        });
    }, [activeIndex]);


    // const togglePlayback = (index: number) => {
    //     const video = videoRefs.current[index];
    //     if (video) {
    //         return video.paused ? video.play() : video.pause();
    //     }

    //     const iframe = iframeRefs.current[index];
    //     if (iframe) {
    //         iframe.contentWindow?.postMessage(
    //             JSON.stringify({
    //                 event: 'command',
    //                 func: 'playVideo',
    //                 args: '',
    //             }),
    //             '*'
    //         );
    //     }
    // };

    const togglePlayback = (index: number) => {
        setUserInteracted(true); // unlock audio globally after first tap

        const video = videoRefs.current[index];
        if (video) {
            if (video.paused) {
                video.muted = false; // unmute after tap
                video.play();
            } else {
                video.pause();
            }
            return;
        }

        const iframe = iframeRefs.current[index];
        if (iframe?.contentWindow) {
            iframe.contentWindow.postMessage(
                JSON.stringify({ event: "command", func: "unMute" }),
                "*"
            );
            iframe.contentWindow.postMessage(
                JSON.stringify({ event: "command", func: "playVideo" }),
                "*"
            );
        }
    };




    const fetchReels = async (currentPage: number) => {
        try {
            const payload = {
                page: currentPage,
                rowsPerPage: 1000000000,
                link: userID || null
            };

            const reels = await put('/customer/reels', payload);
            const newReels = reels?.data?.data?.Reels || [];

            setData(prev => {
                const merged = [...prev];
                newReels.forEach((newReel: any) => {
                    const existingIndex = merged.findIndex(r => r.id === newReel.id);
                    if (existingIndex > -1) {
                        // Keep the local liked state if changed
                        merged[existingIndex] = {
                            ...newReel,
                            liked: merged[existingIndex].liked,
                            likes: merged[existingIndex].likes
                        };
                    } else {
                        merged.push(newReel);
                    }
                });
                return merged;
            });
        } catch (error) {
            console.error("Failed to fetch reels.", error);
        }
    };

    useEffect(() => {
        fetchReels(1);
    }, []);


    const [newreel, setNewReel] = useState<any>(null);
    const fetchReelsbyId = async () => {
        try {
            if (reelID != null) {
                const getreels = await get(`/customer/reels/${reelID}`);
                if (getreels?.data?.data && getreels?.data?.success) {
                    const newReel = getreels.data.data;
                    setNewReel(newReel); // Set the new reel data

                    // Update data state
                    setData((prev) => {
                        // Filter out the reel with the same ID
                        const filteredPrev = prev.filter((reel: any) => reel.id !== reelID);
                        // Return a new array with the new reel at the start
                        return [newReel, ...filteredPrev];
                    });

                    // Log filtered previous data using the latest state
                    console.log(data.filter((reel: any) => reel.id !== reelID), "FilteredPreviousData");
                }
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (reelID !== null) {
            fetchReelsbyId();
        }
    }, [reelID]); // Ensure to include reelID as a dependency

    useEffect(() => {
        if (reelID !== null) {

        }
    }, [reelID])

    // console.log(data, "Filtered Previous Data");

    const [selectedReel, setSelectedReel] = useState<any>(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [shareLink, setShareLink] = useState("");
    const [isCopy, setIsCopy] = useState<any>(false);
    const handleReelClick = (reel: any) => {
        setShareLink(window.location.origin + "/?reel=" + reel.slug);
        // setShareLink(window.location.origin + "/?reel=" + reel.id);
        setIsShareModalOpen(true);
    };

    const copyToClipboard = async () => {
        if (typeof navigator.clipboard !== 'undefined') {
            try {
                await navigator.clipboard.writeText(shareLink);
            } catch (err) {
                console.error("Failed to copy: ", err);
            }
        } else {
            // Fallback for older browsers
            const textArea = document.createElement("textarea");
            textArea.value = shareLink;

            // Ensure the textarea is not visible
            textArea.style.position = "fixed"; // Prevent scrolling to bottom of page in MS Edge.
            textArea.style.opacity = "0";

            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();

            try {
                document.execCommand("copy");
                setIsCopy(true);
                setTimeout(() => setIsCopy(false), 2000); // Reset after 2 seconds
                // alert("copied");
            } catch (err) {
                console.error("Fallback: Failed to copy: ", err);
            } finally {
                document.body.removeChild(textArea);
            }
        }
    };


    // console.log("shareLink", shareLink);

    const [isUserLike, setIsUserLike] = useState<any>(false);
    const likeDislikeFunction = async (reel: any) => {
        if (!user) {
            return router?.push('/sign-in');
        }

        // Optimistic UI update
        setData(prevData =>
            prevData.map(item =>
                item.id === reel.id
                    ? {
                        ...item,
                        liked: !item.liked,
                        likes: item.liked ? +(item.likes) - 1 : +(item.likes) + 1
                    }
                    : item
            )
        );

        try {
            const res = await patch(`/customer/reels/${reel.id}`, {
                likes: reel.liked ? -1 : 1
            });

            if (!res?.data?.success) {
                // If API fails, revert changes
                setData(prevData =>
                    prevData.map(item =>
                        item.id === reel.id
                            ? {
                                ...item,
                                liked: reel.liked,
                                likes: reel.likes
                            }
                            : item
                    )
                );
            }
        } catch (error) {
            // Revert on error
            setData(prevData =>
                prevData.map(item =>
                    item.id === reel.id
                        ? {
                            ...item,
                            liked: reel.liked,
                            likes: reel.likes
                        }
                        : item
                )
            );
        }
    };



    return (
        <>
            <section className="ReelsView_sec">
                {/* <Swiper
                    direction={'vertical'}
                    slidesPerView={1}
                    spaceBetween={30}
                    mousewheel={true}
                    pagination={{
                        clickable: true,
                    }}
                    modules={[Mousewheel, Pagination]}
                    nested={true}
                    className="mySwiper"

                >
                    {
                        data.map((reel, index) => (
                            <SwiperSlide>
                                <div
                                    className="ReelsView_box cardbox relative reel-item"
                                    key={reel.id}
                                    data-index={index}
                                >

                                    <div className="toppart">
                                        <div className="left">
                                            <div className="profile_pic">
                                                <FallbackImage src={reel.seller.sellerProfile.business_logo} defaultSrc={defaultImage} height={150} width={150} />
                                            </div>
                                            <div className="description">
                                                <h6 className="name">
                                                    {reel.seller.sellerProfile.business_name}
                                                </h6>
                                                <p>
                                                    {timeAgo(reel.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="right">
                                            <button className="btn more_btn">
                                                <i className="fa-solid fa-ellipsis"></i>

                                                <div className="morebtn_dropox common_bg_color" >
                                                    <ul>
                                                        <li onClick={() => handleReelClick(reel)}><p><span>Share</span><i className="fa-solid fa-share"></i></p></li>
                                                    </ul>
                                                </div>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="video_wrap relative" onClick={() => togglePlayback(index)}>

                                        {reel.source === 'INAPP' && reel.reel && (
                                            <video
                                                ref={(el: any) => (videoRefs.current[index] = el)}
                                                src={reel.reel}
                                                poster={reel.thumbnail}
                                                className="w-full h-full object-cover"
                                                loop
                                                playsInline
                                                muted // important to allow autoplay
                                                preload="metadata"
                                                controls={false}
                                            />
                                        )}

                                        {reel.source === 'YOUTUBE' && reel.youtubeLink && (
                                            <iframe
                                                ref={(el: any) => (iframeRefs.current[index] = el)}
                                                className="w-full h-full pointer-events-none"
                                                src={`https://www.youtube.com/embed/${extractYouTubeId(reel.youtubeLink)}?enablejsapi=1&rel=0&controls=0&modestbranding=1`}
                                                allow="autoplay; encrypted-media"
                                                frameBorder="0"
                                                allowFullScreen
                                            />
                                        )}

                                        {reel.source === 'FACEBOOK' && reel.facebookLink && (
                                            <iframe
                                                ref={(el: any) => (iframeRefs.current[index] = el)}
                                                className="w-full h-full"
                                                src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
                                                    reel.facebookLink
                                                )}&show_text=false&autoplay=true&mute=1&allowfullscreen=true`}
                                                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                                                frameBorder="0"
                                                allowFullScreen
                                            />
                                        )}


                                    </div>
                                    <div className='absolute bottom-[95px] left-0 right-0 !px-3 h-[120px] z-[5]'>
                                        <Swiper
                                            slidesPerView={3}
                                            spaceBetween={35}
                                            breakpoints={{
                                                480: { slidesPerView: 3, spaceBetween: 45 },
                                                576: { slidesPerView: 3, spaceBetween: 50 },
                                                768: { slidesPerView: 3, spaceBetween: 45 },
                                                991: { slidesPerView: 3, spaceBetween: 50 },
                                                1199: { slidesPerView: 3, spaceBetween: 50 },
                                                1366: { slidesPerView: 3, spaceBetween: 50 },
                                            }}
                                            navigation={true}
                                            modules={[Pagination, Navigation]}
                                            nested={true}
                                            className="mySwiper !px-5"
                                        >
                                            {reel && reel?.products?.length > 0 && reel?.products?.map((product: any) => (
                                                <SwiperSlide key={product?.id}>
                                                    <Image src={product?.images?.[0]?.src} alt={product.name} height={500} width={500} className='!h-[100px] !w-[100px] rounded-md' />
                                                    <span className='text-gray-200'>{product.name}</span>
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    </div>
                                    <div className='!ml-3 !mt-2 flex items-center gap-3'>
                                        {reel.liked ?
                                            <i className="fa-solid fa-heart text-[#C90D0D] text-[28px] cursor-pointer" onClick={() => likeDislikeFunction(reel)}></i>
                                            :
                                            <i
                                                className={`text-[28px] fa-regular fa-heart cursor-pointer`}
                                                onClick={() => likeDislikeFunction(reel)}
                                            ></i>
                                        }
                                        <span>{formatLikesCount(reel.likes)}</span>
                                    </div>
                                </div>
                            </SwiperSlide>
                        ))
                    }

                </Swiper> */}
                {data?.length > 0 && data.map((reel, index) => (
                    <div
                        className="ReelsView_box cardbox relative reel-item"
                        key={reel.id}
                        data-index={index}
                    >

                        <div className="toppart">
                            <div className="left">
                                <div className="profile_pic">
                                    <FallbackImage src={reel?.seller?.sellerProfile?.business_logo !== null && reel?.seller?.sellerProfile?.business_logo} defaultSrc={defaultImage} height={150} width={150} />
                                </div>
                                <div className="description">
                                    <h1 className="name cursor-pointer" onClick={() => router?.push(`/sellerprofile/${encryptId(reel?.seller?.id)}`)}>
                                        {reel?.seller?.sellerProfile?.business_name}
                                    </h1>
                                    <p>
                                        {timeAgo(reel.created_at)}
                                    </p>

                                </div>

                            </div>
                            <div className="right">
                                <button className="btn more_btn">
                                    <i className="fa-solid fa-ellipsis"></i>

                                    <div className="morebtn_dropox common_bg_color" >
                                        <ul>
                                            <li onClick={() => handleReelClick(reel)}><p><span>Share</span><i className="fa-solid fa-arrow-up-from-bracket"></i></p></li>
                                        </ul>
                                    </div>
                                </button>
                            </div>
                        </div>
                        {
                            reel.desc && (
                                <div className="pb-1 mb-1">
                                    <span className="w-[90%] top-[80px] left-[15px] inline-block">
                                        <ReadMore desc={reel.desc} />
                                    </span>
                                </div>
                            )
                        }

                        <div className="video_wrap relative" onClick={() => togglePlayback(index)}>

                            {reel.source === 'INAPP' && reel.reel && (
                                <video
                                    ref={(el: any) => (videoRefs.current[index] = el)}
                                    src={reel.reel}
                                    poster={reel.thumbnail}
                                    className="w-full h-full object-cover"
                                    loop
                                    playsInline
                                    muted // important to allow autoplay
                                    preload="metadata"
                                    controls={false}
                                />
                            )}

                            {reel.source === 'YOUTUBE' && reel.youtubeLink && (
                                <iframe
                                    ref={(el: any) => (iframeRefs.current[index] = el)}
                                    className="w-full h-full pointer-events-none"
                                    src={`https://www.youtube.com/embed/${extractYouTubeId(reel.youtubeLink)}?enablejsapi=1&rel=0&controls=0&modestbranding=1`}
                                    allow="autoplay; encrypted-media"
                                    frameBorder="0"
                                    allowFullScreen
                                />
                            )}

                            {reel.source === 'FACEBOOK' && reel.facebookLink && (
                                <iframe
                                    ref={(el: any) => (iframeRefs.current[index] = el)}
                                    className="w-full h-full"
                                    src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
                                        reel.facebookLink
                                    )}&show_text=false&autoplay=true&mute=1&allowfullscreen=true`}
                                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                                    frameBorder="0"
                                    allowFullScreen
                                />
                            )}


                        </div>
                        <div className='absolute bottom-[95px] left-0 right-0 !px-3 h-[120px] z-[5]'>
                            <Swiper
                                slidesPerView={3}
                                spaceBetween={35}
                                breakpoints={{
                                    480: { slidesPerView: 3, spaceBetween: 45 },
                                    576: { slidesPerView: 3, spaceBetween: 50 },
                                    768: { slidesPerView: 3, spaceBetween: 45 },
                                    991: { slidesPerView: 3, spaceBetween: 50 },
                                    1199: { slidesPerView: 3, spaceBetween: 50 },
                                    1366: { slidesPerView: 3, spaceBetween: 50 },
                                }}
                                navigation={true}
                                modules={[Pagination, Navigation]}
                                className="mySwiper !px-5"
                            >
                                {reel && reel?.products?.length > 0 && reel?.products?.map((product: any) => (
                                    <SwiperSlide key={product?.id}
                                        className='cursor-pointer'
                                        onClick={() => router.push(`/products/${product?.slug}`)}
                                    >
                                        <FallbackImage src={product?.images?.[0]?.src} defaultSrc={defaultProductImage} alt={product.name} height={500} width={500} className='!h-[100px] !w-[100px] rounded-md !mb-0' />
                                        <span className='text-gray-200'>{product.name}</span>
                                    </SwiperSlide>
                                ))}
                            </Swiper>

                        </div>
                        {/* <span className="text-gray-200 absolute! w-[90%]! top-[80px]! left-[15px]!">
                            <ReadMore desc={reel.desc} />
                        </span> */}
                        <div className='!ml-3 !mt-2 flex items-center gap-3'>
                            {reel.liked ?
                                <i className="fa-solid fa-heart text-[#C90D0D] text-[28px] cursor-pointer" onClick={() => likeDislikeFunction(reel)}></i>
                                :
                                <i
                                    className={`text-[28px] fa-regular fa-heart cursor-pointer`}
                                    onClick={() => likeDislikeFunction(reel)}
                                ></i>
                            }
                            <span>{formatLikesCount(reel.likes)}</span>
                        </div>
                    </div>
                ))}
            </section>


            {/* <CommonModal open={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} title='Share this reel'>
                <div className="w-full rounded-lg !p-6 animate-fadeIn">



                    <div className="flex items-center justify-center gap-6 w-full">
                        <a
                            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLink)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center !p-3  rounded hover:bg-gray-100 transition"
                        >
                          
                            <i className="fa-brands fa-facebook text-blue-600 text-[50px]"></i>
                           
                        </a>

                        <a
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareLink)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center !p-3  rounded hover:bg-gray-100 transition"
                        >
                            
                            <i className="fa-brands fa-square-whatsapp text-green-500 text-[50px]"></i>
                           
                        </a>

                        <a
                            href={`https://www.instagram.com/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center !p-3  rounded hover:bg-gray-100 transition"
                        >
                           
                            <i className="fa-brands fa-square-instagram text-pink-500 text-[50px]"></i>
                            
                        </a>

                    </div>

                    <div className="form_wrap">

                        <div className="box relative">
                            <CommonInput type='text' name='shareLink' label='Share Link' value={shareLink} onChange={(e) => ""} className='!mt-4' />
                            <button
                                onClick={copyToClipboard}
                                className="flex flex-col items-center !p-3 cursor-pointer rounded  transition absolute top-[10px] right-[2px]"
                            >
                                <span className="!mt-1 ">
                                    <i className="fa-solid fa-copy text-[20px]"></i>
                                </span>
                            </button>
                        </div>
                    </div>

                </div>
                <div className="!mt-4 flex justify-end items-center">
                    <button
                        onClick={() => setIsShareModalOpen(false)}
                        className="!mt-4 w-full !py-2 common_btn2 text-center"
                    >
                        Close
                    </button>
                </div>
            </CommonModal> */}

            <CommonModal
                open={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                title={`Share`}
                className='lg:!w-[22%] md:!w-[40%] sm:!w-[60%] xs:!w-[90%] !w-[95%]'
            >
                <div className="w-full rounded-lg p-6 animate-fadeIn scale-95 animate-[fadeIn_0.3s_ease-out_forwards]">

                    <div className="flex justify-center items-center gap-5">
                        <a
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareLink)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col items-center rounded-lg transition-all duration-200 hover:scale-110  active:scale-95 group"
                        >
                            <div className='!mb-3'>
                                <Image src={whatsappIcon} alt="linkIcon" width={100} height={100} className='!w-[48px] !h-[48px] self-center   ' />
                            </div>
                        </a>
                        <p>
                            {`OR`}
                        </p>
                        <CustomTooltip content={isCopy ? "Copied" : "Copy"}>
                            <button
                                onClick={copyToClipboard}
                                className="!p-0 !mb-3"
                            >
                                <div className='rotate-[-45deg] iconBoxb !p-4 rounded-full  transition-all duration-200 hover:scale-110  active:scale-95 group'>
                                    <Image src={linkIcon} alt="linkIcon" width={100} height={100} className='!w-[20px] !h-[20px] self-center  ' />
                                </div>

                            </button>
                        </CustomTooltip>
                        {/* {isCopy && " Copied"} */}
                    </div>

                    {/* <div className='w-full display flex items-center justify-center gap-2'>
                        <span className='w-[30px] common_border'></span>
                        <span className='text-center'>OR</span>
                        <span className='w-[30px] common_border'></span>
                    </div> */}

                    {/* <div className="form_wrap !mt-2 ">
                        <div className="box relative">
                            <CommonInput
                                type="text"
                                name="shareLink"
                                label="Share Link"
                                value={shareLink}
                                onChange={() => { }}
                                className="mt-4"
                            />
                            <button
                                onClick={copyToClipboard}
                                className="flex flex-col items-center p-3 cursor-pointer absolute top-[9px] right-[14px] transition-transform duration-200 common_border !px-3 rounded-full bg-[var(--sk-primary-color)] text-gray-200 "
                            >
                                {isCopy ?
                                    <div className='flex gap-1 justify-center items-center'>
                                        <i className="fa-solid fa-check text-[15px]"></i>
                                        <span>copied</span>
                                    </div>
                                    :
                                    <div className='flex gap-1 justify-center items-center'>
                                        <i className="fa-solid fa-copy text-[15px]"></i>
                                        <span>copy</span>
                                    </div>
                                }

                            </button>
                        </div>
                    </div> */}
                    {/* <div className="mt-4 flex justify-end items-center gap-2">
                        <a
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareLink)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            // className="w-full !py-2 common_border d-block text-center transition-transform duration-200 hover:scale-[1.02] active:scale-95"
                            className="!py-2 !px-4 flex gap-1 items-center rounded-full transition-all duration-200 bg-green-700 active:scale-95 group common_border"
                        >
                            <i className={`fa-brands fa-square-whatsapp text-green-600 text-[20px] transition-transform duration-300 group-hover:rotate-6`}></i>
                            <span className="text-xs text-white transition-opacity">
                                {`WhatsApp`}
                            </span>
                        </a>
                        <button
                            onClick={() => setIsShareModalOpen(false)}
                            className="w-full !py-2 common_btn2 text-center transition-transform duration-200 hover:scale-[1.02] active:scale-95"
                        >
                            Close
                        </button>
                    </div> */}
                </div>
            </CommonModal >

        </>
    );
};

export default ReelsView

function extractYouTubeId(url: string) {
    const match = url.match(/(?:youtu\.be\/|\/shorts\/|v=)([^\&\?\/]+)/);
    return match?.[1] ?? '';
}