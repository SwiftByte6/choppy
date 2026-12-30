"use client";

import { motion, useReducedMotion } from "framer-motion";

const WAVE_BARS = [14, 24, 34, 20, 38, 28, 16, 32, 22, 12];
const OVERSHOOT = [0.3, 1.3, 0.5, 1];

export default function MicButton({
  state = "idle", // "idle" | "preparing" | "listening" | "disabled"
  reducedMotion = false,
  onTap,
  onCancel,
}) {
  const osReducedMotion = useReducedMotion();
  const prefersReducedMotion = osReducedMotion || reducedMotion;
  const isListening = state === "listening";
  const isPreparing = state === "preparing";
  const isDisabled = state === "disabled";

  return (
    <div className="relative flex h-[66px] w-[65.6%] max-w-[258px] items-center justify-center">
      {/* Cancel button slides out to the left from behind the pill 60ms later (kept neutral #222, not red) */}
      <motion.button
        type="button"
        onClick={onCancel}
        aria-label="Cancel recording"
        tabIndex={isListening ? 0 : -1}
        aria-hidden={!isListening}
        initial={false}
        animate={
          isListening
            ? { opacity: 1, x: 0, scale: 1, pointerEvents: "auto" }
            : { opacity: 0, x: 34, scale: 0.7, pointerEvents: "none" }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                duration: 0.34,
                delay: isListening ? 0.06 : 0,
                ease: OVERSHOOT,
              }
        }
        className="absolute left-0 flex h-[66px] w-[66px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#222222] text-white transition-transform active:scale-[0.94]"
      >
        <img
          src="/assets/back-to-voice.svg"
          alt=""
          width={20}
          height={20}
          className="block h-[20px] w-[20px]"
        />
      </motion.button>

      {/* Main pill */}
      <motion.button
        type="button"
        onClick={onTap}
        aria-label={
          isListening
            ? "Stop recording and send"
            : isPreparing
              ? "Getting microphone ready"
              : isDisabled
                ? "Allow microphone"
                : "Tap to talk"
        }
        initial={false}
        animate={{
          width: isListening ? "calc(100% - 76px)" : "100%",
          x: isListening ? 38 : 0,
          opacity: isDisabled ? 0.4 : isPreparing ? 0.85 : 1,
        }}
        whileTap={
          prefersReducedMotion
            ? undefined
            : {
                scale: 0.93,
                transition: { duration: 0.1, ease: "easeOut" },
              }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                width: { duration: 0.34, ease: OVERSHOOT },
                x: { duration: 0.34, ease: OVERSHOOT },
                scale: { duration: 0.5, ease: OVERSHOOT },
                opacity: { duration: 0.2 },
              }
        }
        className="relative z-10 flex h-[66px] cursor-pointer items-center justify-center rounded-[33px] border-0 bg-white p-0"
      >
        {isListening ? (
          <div className="flex items-center justify-center gap-[5px]" aria-hidden="true">
            {WAVE_BARS.map((height, idx) => (
              <motion.span
                key={idx}
                className="block h-[38px] w-[4px] rounded-full bg-black will-change-transform"
                style={{ transformOrigin: "50% 50%" }}
                initial={{ scaleY: Math.max(0.22, height / 95) }}
                animate={
                  prefersReducedMotion
                    ? { scaleY: Math.max(0.28, (height * 0.65) / 38) }
                    : {
                        scaleY: [
                          Math.max(0.22, (height * 0.35) / 38),
                          height / 38,
                          Math.max(0.26, (height * 0.5) / 38),
                          Math.max(0.36, (height * 0.85) / 38),
                          Math.max(0.22, (height * 0.35) / 38),
                        ],
                      }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.95 + (idx % 3) * 0.18,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: idx * 0.06,
                      }
                }
              />
            ))}
          </div>
        ) : (
          <img
            src="/assets/voice-icon.svg"
            alt=""
            width={52}
            height={52}
            className="block h-[52px] w-[52px]"
          />
        )}
      </motion.button>
    </div>
  );
}
