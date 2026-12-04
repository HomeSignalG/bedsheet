"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Approved BackEasy demonstration video: 1920 × 1080, 16:9, H.264. */
const VIDEO_SRC = "/videos/backeasy-instruction.mp4";
const POSTER_SRC = "/videos/backeasy-instruction-poster.jpg";

type FullscreenVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/**
 * The BackEasy demonstration video.
 *
 * - The 16:9 box is reserved by CSS before anything loads, so nothing shifts.
 * - The MP4 is not requested until the box nears the viewport.
 * - It plays muted and looped while at least half visible, and pauses when
 *   scrolled away or when the tab is hidden.
 * - Visitors who prefer reduced motion get the poster and must press play.
 * - A pause the visitor chose is never overridden by autoplay logic.
 */
export default function DemoVideo({ label }: { label: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const visibleRef = useRef(false);
  const userPausedRef = useRef(false);
  const reducedRef = useRef(false);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  /** Autoplay only when every condition allows it; a refusal is not an error. */
  const maybePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.paused) return;
    if (
      !visibleRef.current ||
      userPausedRef.current ||
      reducedRef.current ||
      document.hidden
    ) {
      return;
    }
    video.play().catch(() => {
      /* Autoplay blocked: stay on the poster; the play button still works. */
    });
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = motion.matches;
    const onMotion = () => {
      reducedRef.current = motion.matches;
      if (motion.matches) videoRef.current?.pause();
    };
    motion.addEventListener("change", onMotion);

    // Defer the download until the video is about to be reached.
    const loader = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          loader.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    loader.observe(frame);

    const watcher = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        if (visibleRef.current) maybePlay();
        else videoRef.current?.pause();
      },
      { threshold: [0, 0.5, 1] },
    );
    watcher.observe(frame);

    const onVisibility = () => {
      if (document.hidden) videoRef.current?.pause();
      else maybePlay();
    };
    const onFullscreen = () => setFullscreen(document.fullscreenElement === frame);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("fullscreenchange", onFullscreen);

    return () => {
      motion.removeEventListener("change", onMotion);
      loader.disconnect();
      watcher.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("fullscreenchange", onFullscreen);
    };
  }, [maybePlay]);

  // Once the source is attached, start if the video is already in view.
  useEffect(() => {
    if (load) maybePlay();
  }, [load, maybePlay]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    setLoad(true);
    if (video.paused) {
      userPausedRef.current = false;
      video.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  }

  function toggleFullscreen() {
    const frame = frameRef.current;
    const video = videoRef.current as FullscreenVideo | null;
    if (!frame || !video) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (frame.requestFullscreen) {
      frame.requestFullscreen().catch(() => {});
    } else {
      // iOS Safari only fullscreens the video element itself.
      video.webkitEnterFullscreen?.();
    }
  }

  const button =
    "flex h-10 w-10 items-center justify-center rounded-full bg-charcoal/80 text-cream transition-colors hover:bg-charcoal-deep";

  return (
    <div
      ref={frameRef}
      className="relative mx-auto aspect-video w-full max-w-[1100px] overflow-hidden rounded-lg bg-ivory [&:fullscreen]:max-w-none [&:fullscreen]:rounded-none [&:fullscreen]:bg-black"
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-contain"
        src={load ? VIDEO_SRC : undefined}
        poster={POSTER_SRC}
        width={1920}
        height={1080}
        preload={load ? "metadata" : "none"}
        muted
        loop
        playsInline
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="absolute bottom-3 left-3 flex gap-2">
        <button
          type="button"
          onClick={togglePlay}
          className={button}
          aria-label={playing ? "Pause video" : "Play video"}
        >
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <rect x="3" y="2" width="3.5" height="12" rx="0.5" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="0.5" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4 2.5v11a.5.5 0 0 0 .77.42l8.5-5.5a.5.5 0 0 0 0-.84l-8.5-5.5A.5.5 0 0 0 4 2.5z" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className={button}
          aria-label={fullscreen ? "Exit full screen" : "Play video full screen"}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            {fullscreen ? (
              <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" />
            ) : (
              <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
