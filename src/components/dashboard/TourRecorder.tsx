"use client";

import { useState, useRef, useEffect } from "react";
import {
  Video,
  Play,
  Square,
  Pause,
  Download,
  Sparkles,
  CheckCircle,
  X,
  Volume2,
  Clock,
  RotateCcw,
  Eye,
  Film,
  Camera,
} from "lucide-react";

export function TourRecorder() {
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Auto Tour State
  const [isAutoTourRunning, setIsAutoTourRunning] = useState(false);
  const [currentTourStep, setCurrentTourStep] = useState(0);
  const [tourSubtitle, setTourSubtitle] = useState("");

  // Video Output State
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const autoTourTimeoutRef = useRef<NodeJS.Timeout[]>([]);

  // Format time MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Dispatch custom dashboard actions
  const triggerDashboardAction = (action: string, payload: Record<string, any> = {}) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("jeevan-tour-action", {
          detail: { action, ...payload },
        })
      );
    }
  };

  // Start actual recording
  const startRecordingStream = async () => {
    try {
      // Prompt user to select screen/tab to record with optional tab audio
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: "browser",
          frameRate: { ideal: 60, max: 60 },
        },
        audio: true,
      });

      streamRef.current = stream;
      recordedChunksRef.current = [];

      // Determine best supported mimeType
      const mimeTypes = [
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm;codecs=h264,opus",
        "video/webm",
        "video/mp4",
      ];
      let selectedMime = "";
      for (const mime of mimeTypes) {
        if (MediaRecorder.isTypeSupported(mime)) {
          selectedMime = mime;
          break;
        }
      }

      const recorder = new MediaRecorder(
        stream,
        selectedMime ? { mimeType: selectedMime, videoBitsPerSecond: 8000000 } : undefined
      );

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const fullBlob = new Blob(recordedChunksRef.current, {
          type: selectedMime || "video/webm",
        });
        setRecordedBlob(fullBlob);
        const url = URL.createObjectURL(fullBlob);
        setRecordedVideoUrl(url);
        setShowPreviewModal(true);

        // Stop all media tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }

        // Reset timers & auto-tour
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
        setIsRecording(false);
        setIsPaused(false);
        setIsAutoTourRunning(false);
      };

      // Listen for user stopping screen share from browser banner
      stream.getVideoTracks()[0].onended = () => {
        stopRecording();
      };

      recorder.start(250); // Slice every 250ms for reliable chunks
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setIsPaused(false);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);

      return true;
    } catch (err) {
      console.error("Screen recording access denied or failed:", err);
      return false;
    }
  };

  // Stop recording
  const stopRecording = () => {
    // Clear any running auto-tour scripts
    autoTourTimeoutRef.current.forEach((t) => clearTimeout(t));
    autoTourTimeoutRef.current = [];

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsRecording(false);
    setIsAutoTourRunning(false);
  };

  // Toggle pause
  const togglePause = () => {
    if (!mediaRecorderRef.current) return;
    if (isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
  };

  // Run Choreographed Automated Prototype Tour
  const runAutoTourSequence = async () => {
    // Countdown 3, 2, 1
    setCountdown(3);
    await new Promise((r) => setTimeout(r, 900));
    setCountdown(2);
    await new Promise((r) => setTimeout(r, 900));
    setCountdown(1);
    await new Promise((r) => setTimeout(r, 900));
    setCountdown(null);

    const started = await startRecordingStream();
    if (!started) {
      setIsAutoTourRunning(false);
      return;
    }

    setIsAutoTourRunning(true);
    autoTourTimeoutRef.current = [];

    const plan = [
      {
        delay: 500,
        step: 1,
        subtitle: "1/10: Jeevan AI — Cross-Category Cultural Intelligence Platform",
        action: () => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
      {
        delay: 12000,
        step: 2,
        subtitle: "2/10: Live Telemetry HUD — 5.5M+ Indexed Taste Graph Nodes & Lift",
        action: () => {
          const telemetry = document.querySelector("#telemetry-bar");
          if (telemetry) {
            telemetry.scrollIntoView({ behavior: "smooth", block: "center" });
          } else {
            window.scrollTo({ top: 420, behavior: "smooth" });
          }
        },
      },
      {
        delay: 24000,
        step: 3,
        subtitle: "3/10: Spatial Travel Concierge — Nolan + Radiohead + Tadao Ando in Tokyo",
        action: () => {
          triggerDashboardAction("switch-tab", { tab: "travel" });
          triggerDashboardAction("select-preset", { presetId: "architectural" });
          triggerDashboardAction("select-city", { city: "Tokyo" });
          triggerDashboardAction("filter-time", { slot: "all" });
          window.scrollTo({ top: 640, behavior: "smooth" });
        },
      },
      {
        delay: 38000,
        step: 4,
        subtitle: "4/10: Chronological Slot Filtering — Curated Morning & Evening Venues",
        action: () => {
          triggerDashboardAction("filter-time", { slot: "morning" });
          setTimeout(() => triggerDashboardAction("filter-time", { slot: "evening" }), 4500);
          setTimeout(() => triggerDashboardAction("filter-time", { slot: "all" }), 9000);
          window.scrollTo({ top: 760, behavior: "smooth" });
        },
      },
      {
        delay: 52000,
        step: 5,
        subtitle: "5/10: Cross-City & Aesthetic Switching — Nocturne Couture & Modular Synth",
        action: () => {
          triggerDashboardAction("select-preset", { presetId: "melancholy" });
          setTimeout(() => triggerDashboardAction("select-preset", { presetId: "electronic" }), 8000);
          window.scrollTo({ top: 820, behavior: "smooth" });
        },
      },
      {
        delay: 70000,
        step: 6,
        subtitle: "6/10: Maximin Match Matrix — 93.4% Mutual Floor & 3-Act Date Plan",
        action: () => {
          triggerDashboardAction("switch-tab", { tab: "match" });
          window.scrollTo({ top: 640, behavior: "smooth" });
        },
      },
      {
        delay: 90000,
        step: 7,
        subtitle: "7/10: Brand Direction Studio — 5-Tone Color Palette, Sonic & Wardrobe",
        action: () => {
          triggerDashboardAction("switch-tab", { tab: "studio" });
          window.scrollTo({ top: 650, behavior: "smooth" });
        },
      },
      {
        delay: 110000,
        step: 8,
        subtitle: "8/10: Taste Topology & Equalizer — Live Multi-Axis SVG Radar Modulation",
        action: () => {
          triggerDashboardAction("switch-tab", { tab: "topology" });
          triggerDashboardAction("select-preset", { presetId: "architectural" });
          triggerDashboardAction("modulate-weights", { weights: { cinema: 95, audio: 88, exploration: 65 } });
          setTimeout(() => {
            triggerDashboardAction("select-preset", { presetId: "melancholy" });
            triggerDashboardAction("modulate-weights", { weights: { cinema: 80, audio: 96, exploration: 82 } });
          }, 8000);
          window.scrollTo({ top: 650, behavior: "smooth" });
        },
      },
      {
        delay: 130000,
        step: 9,
        subtitle: "9/10: Specialized Autonomous Agents — Travel, Match & Studio Architecture",
        action: () => {
          window.scrollTo({ top: document.body.scrollHeight - 1050, behavior: "smooth" });
        },
      },
      {
        delay: 142000,
        step: 10,
        subtitle: "10/10: Jeevan AI Overview — Ready for Live Deployment",
        action: () => {
          triggerDashboardAction("switch-tab", { tab: "travel" });
          triggerDashboardAction("select-preset", { presetId: "architectural" });
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
      {
        delay: 150000,
        step: 10,
        subtitle: "2.5-Minute Prototype Tour Complete — Finalizing Video Capture...",
        action: () => {
          stopRecording();
        },
      },
    ];

    plan.forEach((item) => {
      const t = setTimeout(() => {
        setCurrentTourStep(item.step);
        setTourSubtitle(item.subtitle);
        item.action();
      }, item.delay);
      autoTourTimeoutRef.current.push(t);
    });
  };

  // Download recorded video file
  const downloadVideo = () => {
    if (!recordedVideoUrl) return;
    const a = document.createElement("a");
    a.href = recordedVideoUrl;
    a.download = `jeevan-ai-prototype-tour-${Date.now()}.webm`;
    a.click();
  };

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      autoTourTimeoutRef.current.forEach((t) => clearTimeout(t));
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <>
      {/* Countdown Overlay */}
      {countdown !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-xl animate-in fade-in">
          <div className="text-center space-y-4">
            <div className="w-32 h-32 rounded-full border-4 border-indigo-500/30 flex items-center justify-center mx-auto bg-indigo-600/20 shadow-2xl shadow-indigo-600/50">
              <span className="text-7xl font-extrabold text-white font-mono animate-ping">
                {countdown}
              </span>
            </div>
            <p className="text-sm font-semibold tracking-wider uppercase text-zinc-300">
              Preparing Prototype Tour Recording...
            </p>
          </div>
        </div>
      )}

      {/* Floating Auto-Tour Live Subtitle Banner (Visible while recording auto tour) */}
      {isAutoTourRunning && isRecording && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[90] max-w-xl w-full px-4 animate-in fade-in slide-in-from-top-4">
          <div className="p-3.5 rounded-2xl glass-dock border border-indigo-500/40 shadow-2xl flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
              <div className="space-y-0.5 min-w-0">
                <span className="text-[10px] uppercase font-mono text-indigo-400 font-bold block">
                  GUIDED TOUR • {formatTime(recordingSeconds)} / 02:30
                </span>
                <p className="font-semibold text-white truncate">{tourSubtitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={stopRecording}
              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shrink-0 transition-colors flex items-center gap-1.5 shadow-md shadow-rose-600/30"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop Tour</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Studio Recorder Dock (Bottom Left) */}
      <div className="fixed bottom-6 left-6 z-50">
        {!isOpen && !isRecording && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl glass-dock hover:border-indigo-500/50 text-xs font-semibold text-zinc-200 shadow-2xl shadow-black/40 hover:scale-105 transition-all group"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 group-hover:animate-ping" />
            <Camera className="w-4 h-4 text-indigo-400" />
            <span>Tour Video Recorder</span>
          </button>
        )}

        {/* Expanded Recorder Cockpit */}
        {isOpen && !isRecording && (
          <div className="p-4 rounded-3xl glass-dock border border-white/[0.12] shadow-2xl max-w-xs sm:max-w-sm w-full space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Prototype Video Studio
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Record a 1080p video tour of Jeevan AI to showcase the full prototype, agent modules, and interactive taste radar.
            </p>

            <div className="space-y-2">
              {/* Option 1: Automated Guided Tour */}
              <button
                type="button"
                onClick={runAutoTourSequence}
                className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-white font-semibold text-xs tracking-wide shadow-lg shadow-indigo-600/30 hover:opacity-95 transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
                  <span>Start Automated Guided Tour</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/20 font-mono">
                  Auto 2m 30s
                </span>
              </button>

              {/* Option 2: Manual Freeform Recording */}
              <button
                type="button"
                onClick={startRecordingStream}
                className="w-full py-2.5 px-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-200 text-xs font-semibold transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span>Record Freeform Video</span>
                </div>
                <span className="text-[10px] text-zinc-400">Manual</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1">
              <span className="flex items-center gap-1">
                <Volume2 className="w-3 h-3 text-indigo-400" />
                Tab Audio Supported
              </span>
              <span>HD 60 FPS • WebM / MP4</span>
            </div>
          </div>
        )}

        {/* Active Recording Floating Dock */}
        {isRecording && (
          <div className="p-3.5 rounded-2xl glass-dock border border-rose-500/40 shadow-2xl flex items-center gap-4 animate-in fade-in">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_#f43f5e]" />
              <div className="space-y-0.5">
                <span className="text-[9px] font-mono text-rose-400 font-bold block uppercase tracking-wider">
                  RECORDING
                </span>
                <span className="text-xs font-mono font-bold text-white">
                  {formatTime(recordingSeconds)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 pl-3 border-l border-white/[0.08]">
              {/* Pause/Resume Button */}
              <button
                type="button"
                onClick={togglePause}
                className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 transition-colors"
                title={isPaused ? "Resume Recording" : "Pause Recording"}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              {/* Stop & Save Button */}
              <button
                type="button"
                onClick={stopRecording}
                className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-lg shadow-rose-600/30"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Finish & Save</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Video Preview & Export Modal */}
      {showPreviewModal && recordedVideoUrl && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in">
          <div className="w-full max-w-2xl rounded-3xl glass-cockpit border border-white/[0.15] shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                    Recording Captured
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    Duration: {formatTime(recordingSeconds)}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white">Prototype Tour Video Preview</h3>
              </div>

              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="text-zinc-500 hover:text-zinc-300 p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player */}
            <div className="relative rounded-2xl overflow-hidden border border-white/[0.1] bg-black shadow-inner aspect-video">
              <video
                src={recordedVideoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowPreviewModal(false);
                  setRecordedBlob(null);
                  setRecordedVideoUrl(null);
                }}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Discard & Retake</span>
              </button>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="px-4 py-2.5 rounded-xl text-zinc-400 hover:text-zinc-200 text-xs font-medium transition-colors"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={downloadVideo}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold text-xs tracking-wide shadow-lg shadow-emerald-600/30 hover:opacity-95 transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Video Recording</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
