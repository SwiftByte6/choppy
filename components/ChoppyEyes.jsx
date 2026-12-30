"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";

/**
 * Choppy's two eyes — ONE fixed SVG for Left, ONE fixed SVG for Right.
 * Never swaps SVGs or morphs incompatible path strings (eliminates all triangle glitches).
 * Instead, each eye is a single #0759F5 shape clipped by two pure GPU-animated masks:
 *   - Top slanted lid (drops in for Angry)
 *   - Bottom curved cheek (pushes up for Happy)
 *
 * Exact Figma mood bounds inside the 200x90 box:
 *   - idle:      L(23,18,68x54)  R(107,10,70x62)
 *   - happy:     L(15, 7,76x60)  R(107, 0,78x66)
 *   - listening: L(17,11,74x64)  R(107, 3,76x72)
 *   - angry:     L(21,27,70x48)  R(107,21,72x52)
 */
const BASE_LEFT = { x: 15, y: 0, w: 76, h: 75 };
const BASE_RIGHT = { x: 107, y: 0, w: 78, h: 75 };

const MOOD_TARGETS = {
  idle: {
    left: { x: 8, y: 18, scaleX: 68 / 76, scaleY: 54 / 75, lidY: -84, lidRotate: 0, cheekY: 72 },
    right: { x: 0, y: 10, scaleX: 70 / 78, scaleY: 62 / 75, lidY: -84, lidRotate: 0, cheekY: 72 },
  },
  happy: {
    left: { x: 0, y: 7, scaleX: 76 / 76, scaleY: 60 / 75, lidY: -84, lidRotate: 0, cheekY: 0 },
    right: { x: 0, y: 0, scaleX: 78 / 78, scaleY: 66 / 75, lidY: -84, lidRotate: 0, cheekY: 0 },
  },
  listening: {
    left: { x: 2, y: 11, scaleX: 74 / 76, scaleY: 64 / 75, lidY: -84, lidRotate: 0, cheekY: 72 },
    right: { x: 0, y: 3, scaleX: 76 / 78, scaleY: 72 / 75, lidY: -84, lidRotate: 0, cheekY: 72 },
  },
  angry: {
    left: { x: 6, y: 27, scaleX: 70 / 76, scaleY: 48 / 75, lidY: 14, lidRotate: 18.2, cheekY: 72 },
    right: { x: 0, y: 21, scaleX: 72 / 78, scaleY: 52 / 75, lidY: 14, lidRotate: -18.2, cheekY: 72 },
  },
};

const MOOD_EASE = [0.3, 1.3, 0.5, 1];
const GLANCE_SPOTS = [-22, 0, 19];

export default function ChoppyEyes({ mood = "idle", pokeCount = 0, onPoke }) {
  const prefersReducedMotion = useReducedMotion();
  const [glanceX, setGlanceX] = useState(0);
  const lastGlanceRef = useRef(0);

  const reactionControls = useAnimationControls();
  const blinkControls = useAnimationControls();

  const target = MOOD_TARGETS[mood] || MOOD_TARGETS.idle;

  // 1. Glance loop (idle only): 83ms ease-in-out, never same spot twice in a row
  useEffect(() => {
    if (mood !== "idle" || prefersReducedMotion) {
      setGlanceX(0);
      lastGlanceRef.current = 0;
      return;
    }

    let cancelled = false;
    let timer;

    const scheduleNext = () => {
      const current = lastGlanceRef.current;
      const holdMs =
        current === 0
          ? 1500 + Math.random() * 2000 // centre: 1.5 to 3.5s
          : 500 + Math.random() * 600; // side: 0.5 to 1.1s

      timer = setTimeout(() => {
        if (cancelled) return;
        const choices = GLANCE_SPOTS.filter((s) => s !== current);
        const next = choices[Math.floor(Math.random() * choices.length)];
        lastGlanceRef.current = next;
        setGlanceX(next);
        scheduleNext();
      }, holdMs);
    };

    scheduleNext();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mood, prefersReducedMotion]);

  // 2. Blink loop (idle only): 33ms close (scaleY 0, scaleX 1.23), 70ms open, 50% double blink 390ms apart
  useEffect(() => {
    if (mood !== "idle" || prefersReducedMotion) {
      blinkControls.set({ scaleY: 1, scaleX: 1 });
      return;
    }

    let cancelled = false;
    let timer;

    const doBlink = async () => {
      if (cancelled) return;
      await blinkControls.start({
        scaleY: 0,
        scaleX: 1.23,
        transition: { duration: 0.033, ease: "easeIn" },
      });
      if (cancelled) return;
      await blinkControls.start({
        scaleY: 1,
        scaleX: 1,
        transition: { duration: 0.07, ease: "easeOut" },
      });
    };

    const scheduleBlink = () => {
      const waitMs = 1500 + Math.random() * 2500;
      timer = setTimeout(async () => {
        if (cancelled) return;
        await doBlink();
        if (Math.random() < 0.5 && !cancelled) {
          timer = setTimeout(async () => {
            if (cancelled) return;
            await doBlink();
            scheduleBlink();
          }, 390);
        } else {
          scheduleBlink();
        }
      }, waitMs);
    };

    scheduleBlink();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      blinkControls.stop();
    };
  }, [mood, prefersReducedMotion, blinkControls]);

  // 3. Reaction layer (happy hop, listening perk + breathe, angry puff + shake)
  useEffect(() => {
    let cancelled = false;

    if (prefersReducedMotion) {
      reactionControls.set({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
      return;
    }

    const runReaction = async () => {
      reactionControls.stop();
      reactionControls.set({ x: 0, y: 0, scaleX: 1, scaleY: 1 });

      if (mood === "happy") {
        for (let i = 0; i < 2; i++) {
          if (cancelled) return;
          await reactionControls.start({
            y: -16,
            scaleY: 1.08,
            scaleX: 0.94,
            transition: { duration: 0.18, ease: "easeOut" },
          });
          if (cancelled) return;
          await reactionControls.start({
            y: 0,
            scaleY: 0.9,
            scaleX: 1.06,
            transition: { duration: 0.14, ease: "easeIn" },
          });
          if (cancelled) return;
          await reactionControls.start({
            y: 0,
            scaleY: 1,
            scaleX: 1,
            transition: { duration: 0.35, ease: MOOD_EASE },
          });
        }
      } else if (mood === "listening") {
        await reactionControls.start({
          y: -8,
          scaleX: 1.04,
          scaleY: 1.04,
          transition: { duration: 0.16, ease: "easeOut" },
        });
        if (cancelled) return;
        await reactionControls.start({
          y: 0,
          scaleX: 1,
          scaleY: 1,
          transition: { duration: 0.45, ease: "easeInOut" },
        });
        if (cancelled) return;
        reactionControls.start({
          scaleX: [1, 1.06, 1],
          scaleY: [1, 1.06, 1],
          transition: {
            duration: 1.2,
            repeat: Infinity,
            ease: "easeInOut",
          },
        });
      } else if (mood === "angry") {
        await reactionControls.start({
          scaleX: 1.08,
          scaleY: 1.08,
          x: [0, -9, 9, -7, 7, -3, 0],
          transition: {
            scaleX: { duration: 0.1, ease: "easeOut" },
            scaleY: { duration: 0.1, ease: "easeOut" },
            x: { duration: 0.42, ease: "easeInOut" },
          },
        });
        if (cancelled) return;
        await reactionControls.start({
          scaleX: 1,
          scaleY: 1,
          x: 0,
          transition: { duration: 0.4, ease: MOOD_EASE },
        });
      }
    };

    runReaction();
    return () => {
      cancelled = true;
      reactionControls.stop();
    };
  }, [mood, pokeCount, prefersReducedMotion, reactionControls]);

  const shapeTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: MOOD_EASE };

  const maskTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.24, ease: [0.22, 1, 0.36, 1] };

  const reactionOrigin = mood === "happy" ? "50% 100%" : "50% 50%";

  return (
    <button
      type="button"
      onClick={onPoke}
      aria-label="Poke Choppy"
      className="relative flex h-[90px] w-[200px] cursor-pointer select-none items-center justify-center rounded-[20px] border-0 bg-transparent p-0 focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0759f5]"
    >
      {/* Layer 1: Glance */}
      <motion.div
        aria-hidden="true"
        className="relative h-[90px] w-[200px] will-change-transform"
        animate={{ x: prefersReducedMotion ? 0 : glanceX }}
        transition={{ duration: 0.083, ease: "easeInOut" }}
      >
        {/* Layer 2: Reaction */}
        <motion.div
          className="relative h-[90px] w-[200px] will-change-transform"
          animate={reactionControls}
          style={{ transformOrigin: reactionOrigin }}
        >
          {/* Layer 3: Blink */}
          <motion.div
            className="relative h-[90px] w-[200px] will-change-transform"
            animate={blinkControls}
            style={{ transformOrigin: "50% 50%" }}
          >
            {/* LEFT EYE — single reusable SVG, pure GPU transform */}
            <motion.div
              className="absolute overflow-hidden will-change-transform"
              style={{
                left: BASE_LEFT.x,
                top: BASE_LEFT.y,
                width: BASE_LEFT.w,
                height: BASE_LEFT.h,
                transformOrigin: "0% 0%",
              }}
              initial={false}
              animate={{
                x: target.left.x,
                y: target.left.y,
                scaleX: target.left.scaleX,
                scaleY: target.left.scaleY,
              }}
              transition={shapeTransition}
            >
              <svg
                width={BASE_LEFT.w}
                height={BASE_LEFT.h}
                viewBox={`0 0 ${BASE_LEFT.w} ${BASE_LEFT.h}`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="block h-full w-full"
              >
                <rect
                  x={1}
                  y={1}
                  width={BASE_LEFT.w - 2}
                  height={BASE_LEFT.h - 2}
                  fill="#0759F5"
                />
              </svg>

              {/* Top slanted lid (Angry) — non-overshooting ease so corners never clip */}
              <motion.div
                className="pointer-events-none absolute -left-[42px] -top-[42px] h-[52px] w-[160px] bg-black will-change-transform"
                style={{ transformOrigin: "50% 100%" }}
                initial={false}
                animate={{
                  y: target.left.lidY,
                  rotate: target.left.lidRotate,
                }}
                transition={maskTransition}
              />

              {/* Bottom curved cheek (Happy) — solid black skirt prevents any blue border bleed */}
              <motion.div
                className="pointer-events-none absolute -bottom-[44px] left-[-18px] h-[80px] w-[112px] will-change-transform"
                initial={false}
                animate={{ y: target.left.cheekY }}
                transition={maskTransition}
              >
                <div className="absolute inset-x-0 top-0 h-[78px] rounded-[50%] bg-black" />
                <div className="absolute inset-x-[-4px] bottom-[-4px] top-[39px] bg-black" />
              </motion.div>
            </motion.div>

            {/* RIGHT EYE — single reusable SVG, pure GPU transform */}
            <motion.div
              className="absolute overflow-hidden will-change-transform"
              style={{
                left: BASE_RIGHT.x,
                top: BASE_RIGHT.y,
                width: BASE_RIGHT.w,
                height: BASE_RIGHT.h,
                transformOrigin: "0% 0%",
              }}
              initial={false}
              animate={{
                x: target.right.x,
                y: target.right.y,
                scaleX: target.right.scaleX,
                scaleY: target.right.scaleY,
              }}
              transition={shapeTransition}
            >
              <svg
                width={BASE_RIGHT.w}
                height={BASE_RIGHT.h}
                viewBox={`0 0 ${BASE_RIGHT.w} ${BASE_RIGHT.h}`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="block h-full w-full"
              >
                <rect
                  x={1}
                  y={1}
                  width={BASE_RIGHT.w - 2}
                  height={BASE_RIGHT.h - 2}
                  fill="#0759F5"
                />
              </svg>

              {/* Top slanted lid (Angry) — non-overshooting ease so corners never clip */}
              <motion.div
                className="pointer-events-none absolute -left-[42px] -top-[42px] h-[52px] w-[162px] bg-black will-change-transform"
                style={{ transformOrigin: "50% 100%" }}
                initial={false}
                animate={{
                  y: target.right.lidY,
                  rotate: target.right.lidRotate,
                }}
                transition={maskTransition}
              />

              {/* Bottom curved cheek (Happy) — solid black skirt prevents any blue border bleed */}
              <motion.div
                className="pointer-events-none absolute -bottom-[46px] left-[-18px] h-[84px] w-[114px] will-change-transform"
                initial={false}
                animate={{ y: target.right.cheekY }}
                transition={maskTransition}
              >
                <div className="absolute inset-x-0 top-0 h-[82px] rounded-[50%] bg-black" />
                <div className="absolute inset-x-[-4px] bottom-[-4px] top-[41px] bg-black" />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </button>
  );
}
