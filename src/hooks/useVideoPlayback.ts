import { useEffect, useRef, useState } from 'react';

export const useVideoPlayback = () => {
  const videoRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = entry.intersectionRatio > 0.5;
        setIsInView(isVisible);

        if (isVisible) {
          setTimeout(() => {
            video.play().then(() => setIsPlaying(true)).catch(() => {
              console.log('Video play failed due to browser policy');
            });
          }, 100);
        } else {
          video.pause();
          setIsPlaying(false);
        }
      },
      {
        threshold: [0, 0.25, 0.5, 0.75, 1],
        rootMargin: '-10% 0px -10% 0px',
      }
    );

    observer.observe(video);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      video.currentTime = 0;
      if (isInView) {
        video.play().catch(() => {});
      }
    };

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [isInView]);

  const togglePlayPause = () => {
    // alert('Video playback toggled');
    const video = videoRef.current;
    console.log(video, "video ref in togglePlayPause");
    if (!video) return;

    if (video.paused) {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return { videoRef, isPlaying, isInView, togglePlayPause };
};
