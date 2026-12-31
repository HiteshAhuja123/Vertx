'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

interface AmbientVideoProps {
  src: string;
  poster?: string;
  ariaLabel?: string;
  className?: string;
  /** Apply subtle sRGB editorial contrast grade for Sony S-Log3 footage */
  slogGrade?: boolean;
  /** Show a minimal corner play/pause control */
  showControl?: boolean;
  /** Allow clicking directly on the video frame to play/pause (use when not inside a Link) */
  clickToToggle?: boolean;
  /** Prioritize loading */
  priority?: boolean;
}

export function AmbientVideo({
  src,
  poster,
  ariaLabel = 'VORTX campaign video',
  className = '',
  slogGrade = true,
  showControl = true,
  clickToToggle = false,
  priority = false,
}: AmbientVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userStateRef = useRef<'auto' | 'playing' | 'paused'>('auto');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    // Explicitly enforce muted on the DOM element for reliable browser autoplay
    el.defaultMuted = true;
    el.muted = true;

    const tryAutoPlay = () => {
      if (userStateRef.current === 'paused') return;
      el.muted = true;
      el.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting) {
          tryAutoPlay();
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    tryAutoPlay();

    return () => observer.disconnect();
  }, [src]);

  const togglePlayback = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;

    if (el.paused) {
      userStateRef.current = 'playing';
      el.muted = true;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          el.load();
          el.muted = true;
          el.play().catch(() => {});
        });
    } else {
      userStateRef.current = 'paused';
      el.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div
      onClick={clickToToggle ? togglePlayback : undefined}
      className={`relative w-full h-full overflow-hidden bg-vortx-gray-dark ${
        clickToToggle ? 'cursor-pointer' : ''
      }`}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload={priority ? 'auto' : 'metadata'}
        onPlay={() => setIsPlaying(true)}
        onPlaying={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        aria-label={ariaLabel}
        className={`w-full h-full object-cover ${
          slogGrade ? 'contrast-[1.28] saturate-[1.35] brightness-[0.92]' : ''
        } ${className}`}
      />

      {showControl && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 bg-black/65 backdrop-blur-xs border border-white/25 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
      )}
    </div>
  );
}
