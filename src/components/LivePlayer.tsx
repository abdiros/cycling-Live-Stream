import React, { useState, useEffect } from "react";
import { Lock, Unlock, Play, ShieldCheck, Clock } from "lucide-react";
import { DEFAULT_STREAM_EMBED_URL } from "../data/streamSources";

declare global {
  interface Window {
    og_load?: () => void;
    call_locker?: () => void;
  }
}

const OGADS_LOCKER_URL = "https://apptrck.org/cl/i/rn4m3d";
const PREVIEW_SECONDS = 15;
const STORAGE_KEY = "cycling_live_unlocked";
export const SELECTED_STREAM_STORAGE_KEY = "cls_selected_stream";

export interface LivePlayerProps {
  raceTitle?: string;
  streamUrl?: string;
}

export default function LivePlayer({
  raceTitle = "CYCLING LIVE STREAM",
  streamUrl = DEFAULT_STREAM_EMBED_URL
}: LivePlayerProps) {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get("unlocked") === "1") {
      localStorage.setItem(STORAGE_KEY, "true");
      sessionStorage.setItem(STORAGE_KEY, "true");
      return true;
    }
    return (
      localStorage.getItem(STORAGE_KEY) === "true" ||
      sessionStorage.getItem(STORAGE_KEY) === "true"
    );
  });

  const [previewStarted, setPreviewStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(PREVIEW_SECONDS);
  const [previewEnded, setPreviewEnded] = useState(false);

  const activeStreamUrl = streamUrl || DEFAULT_STREAM_EMBED_URL;
  const activeTitle = raceTitle || "CYCLING LIVE STREAM";

  // Keep selected race & src persisted so OGAds redirect (?unlocked=1) resumes the exact chosen race
  useEffect(() => {
    try {
      localStorage.setItem(
        SELECTED_STREAM_STORAGE_KEY,
        JSON.stringify({ raceTitle: activeTitle, streamUrl: activeStreamUrl })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTitle, activeStreamUrl]);

  useEffect(() => {
    if (!previewStarted || isUnlocked || previewEnded) {
      return;
    }

    if (secondsLeft <= 0) {
      setPreviewEnded(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [previewStarted, secondsLeft, isUnlocked, previewEnded]);

  const handleUnlockClick = () => {
    try {
      localStorage.setItem(
        SELECTED_STREAM_STORAGE_KEY,
        JSON.stringify({ raceTitle: activeTitle, streamUrl: activeStreamUrl })
      );
    } catch {
      // Ignore storage errors
    }

    if (typeof window.og_load === "function") {
      window.og_load();
      return;
    }

    if (typeof window.call_locker === "function") {
      window.call_locker();
      return;
    }

    window.location.href = OGADS_LOCKER_URL;
  };

  const shouldRenderIframe = isUnlocked || (previewStarted && !previewEnded);

  return (
    <div
      className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-lg overflow-hidden shadow-md dark:shadow-2xl transition-colors"
      id="video-stream-player"
    >
      {/* Top Stream Status Header */}
      <div className="bg-slate-50 dark:bg-neutral-950 px-3 sm:px-4 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-neutral-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-red-600"></span>
          </div>
          <span className="font-display font-bold tracking-wider text-[11px] sm:text-xs text-slate-900 dark:text-white uppercase leading-tight truncate">
            LIVE VIDEO — {activeTitle}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {previewStarted && !isUnlocked && !previewEnded && (
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-700/50 px-2 sm:px-2.5 py-0.5 rounded font-mono whitespace-nowrap">
              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span>FREE PREVIEW: {secondsLeft}s</span>
            </div>
          )}

          <div
            className={`flex items-center gap-1.5 text-[10px] sm:text-[11px] px-2 py-0.5 rounded font-mono border whitespace-nowrap ${
              isUnlocked || (previewStarted && !previewEnded)
                ? "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/60 dark:border-emerald-800/40"
                : "text-red-700 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950/60 dark:border-red-800/40"
            }`}
          >
            {isUnlocked || (previewStarted && !previewEnded) ? (
              <>
                <ShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span>STREAM ONLINE</span>
              </>
            ) : (
              <>
                <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                <span>VERIFICATION REQUIRED</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Video Screen Area (cinema dark stage for clean broadcast contrast) */}
      {shouldRenderIframe ? (
        <div className="relative aspect-video w-full bg-black overflow-hidden">
          <iframe
            key={activeStreamUrl}
            src={activeStreamUrl}
            title={`Cycling Live Stream — ${activeTitle}`}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          ></iframe>
        </div>
      ) : (
        <div className="relative w-full min-h-[220px] sm:aspect-video bg-gradient-to-br from-neutral-950 via-neutral-900 to-black flex flex-col items-center justify-center px-4 py-6 sm:p-6 text-center gap-3 sm:gap-4">
          {!previewStarted ? (
            <>
              <div className="p-3 sm:p-4 rounded-full bg-red-600/15 border border-red-600/40 text-red-500">
                <Play className="h-6 w-6 sm:h-8 sm:w-8 fill-current" />
              </div>
              <div className="w-full max-w-md flex flex-col gap-1.5">
                <h2 className="font-display font-bold text-base sm:text-xl md:text-2xl text-white uppercase tracking-tight leading-snug">
                  {activeTitle} — HD Ready
                </h2>
                <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
                  Watch live coverage of {activeTitle} in high definition. Start your{" "}
                  {PREVIEW_SECONDS}-second free preview now, then complete quick verification to
                  keep watching live.
                </p>
              </div>
              <button
                onClick={() => {
                  setPreviewStarted(true);
                  setSecondsLeft(PREVIEW_SECONDS);
                }}
                className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-display font-bold uppercase text-xs tracking-wider px-5 py-2.5 sm:px-6 sm:py-3 rounded shadow-lg transition-all cursor-pointer min-h-[42px]"
              >
                <Play className="h-4 w-4 fill-current shrink-0" />
                <span>Watch Live Stream</span>
              </button>
            </>
          ) : (
            <>
              <div className="p-3 sm:p-4 rounded-full bg-red-600/15 border border-red-600/40 text-red-500">
                <Lock className="h-6 w-6 sm:h-8 sm:w-8" />
              </div>
              <div className="w-full max-w-md flex flex-col gap-1.5">
                <h2 className="font-display font-bold text-base sm:text-xl md:text-2xl text-white uppercase tracking-tight leading-snug">
                  Unlock {activeTitle} Stream
                </h2>
                <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
                  Your free preview has ended. Complete a quick human verification step to
                  continue watching {activeTitle} uninterrupted in HD.
                </p>
              </div>
              <button
                onClick={handleUnlockClick}
                className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-display font-bold uppercase text-xs tracking-wider px-5 py-2.5 sm:px-6 sm:py-3 rounded shadow-lg transition-all cursor-pointer min-h-[42px]"
              >
                <Unlock className="h-4 w-4 shrink-0" />
                <span>Unlock Live Stream Now</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
