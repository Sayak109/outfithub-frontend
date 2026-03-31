import { Swiper, SwiperSlide } from "swiper/react";
import { Mousewheel, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { put } from "@/lib/api";

const ReelsView2 = ({ userID, reelID }: any) => {
    const videoRefs: any = useRef<any[]>([]);
    const iframeRefs: any = useRef<any[]>([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [userInteracted, setUserInteracted] = useState(false);
    const [data, setData] = useState<any[]>([]);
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

    // play/pause when activeIndex changes
    useEffect(() => {
        videoRefs.current.forEach((video: any, i: any) => {
            if (!video) return;
            if (i === activeIndex) {
                video.muted = !userInteracted;
                video.play().catch(() => { });
            } else {
                video.pause();
            }
        });

        iframeRefs.current.forEach((iframe: any, i: any) => {
            if (!iframe?.contentWindow) return;
            if (i === activeIndex) {
                iframe.contentWindow.postMessage(
                    JSON.stringify({ event: "command", func: userInteracted ? "unMute" : "mute" }),
                    "*"
                );
                iframe.contentWindow.postMessage(
                    JSON.stringify({ event: "command", func: "playVideo" }),
                    "*"
                );
            } else {
                iframe.contentWindow.postMessage(
                    JSON.stringify({ event: "command", func: "pauseVideo" }),
                    "*"
                );
            }
        });
    }, [activeIndex, userInteracted]);

    const togglePlayback = (i: number) => {
        setUserInteracted(true);
        const video = videoRefs.current[i];
        if (video) {
            if (video.paused) {
                video.muted = false;
                video.play();
            } else {
                video.pause();
            }
            return;
        }
        const iframe = iframeRefs.current[i];
        if (iframe?.contentWindow) {
            iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "unMute" }), "*");
            iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "playVideo" }), "*");
        }
    };

    return (
        <section className="ReelsView_sec">
            <Swiper
                direction="vertical"
                slidesPerView={1}          // 👈 one screen at a time
                mousewheel                 // allow mouse scroll
                pagination={{ clickable: true }}
                modules={[Mousewheel, Pagination, Navigation]}
                onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)} // 👈 track index
                className="mySwiper"
            >
                {data.map((reel: any, index: any) => (
                    <SwiperSlide key={reel.id}>
                        <div className="ReelsView_box cardbox relative">
                            {/* --- top section --- */}
                            <div className="video_wrap relative" onClick={() => togglePlayback(index)}>
                                {reel.source === "INAPP" && (
                                    <video
                                        ref={(el: any) => (videoRefs.current[index] = el)}
                                        src={reel.reel}
                                        poster={reel.thumbnail}
                                        className="w-full h-full object-cover"
                                        loop
                                        playsInline
                                        muted
                                        preload="metadata"
                                    />
                                )}

                                {/* {reel.source === "YOUTUBE" && (
                                    <iframe
                                        ref={(el: any) => (iframeRefs.current[index] = el)}
                                        className="w-full h-full pointer-events-none"
                                        src={`https://www.youtube.com/embed/${extractYouTubeId(reel.youtubeLink)}?enablejsapi=1&rel=0&controls=0&modestbranding=1`}
                                        allow="autoplay; encrypted-media"
                                        frameBorder="0"
                                        allowFullScreen
                                    />
                                )} */}
                            </div>

                            {/* --- product swiper --- */}
                            {reel.products?.length > 0 && (
                                <div className="absolute bottom-[95px] left-0 right-0 px-3 h-[120px] z-[5]">
                                    <Swiper
                                        slidesPerView={3}
                                        spaceBetween={30}
                                        navigation
                                        modules={[Navigation]}
                                        nested
                                    >
                                        {reel.products.map((p: any) => (
                                            <SwiperSlide key={p.id}>
                                                <Image
                                                    src={p.images?.[0]?.src}
                                                    alt={p.name}
                                                    height={100}
                                                    width={100}
                                                    className="rounded-md"
                                                />
                                                <span className="text-gray-200">{p.name}</span>
                                            </SwiperSlide>
                                        ))}
                                    </Swiper>
                                </div>
                            )}
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
};

export default ReelsView2
