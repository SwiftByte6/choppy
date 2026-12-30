"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import UndoToast from "./UndoToast";

const SNAP_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const SNAP_DURATION_MS = 340;
const DRAG_THRESHOLD_PX = 6;

function SkeletonRow() {
  return (
    <div className="flex h-[64px] w-full flex-col justify-center gap-[10px] border-b border-[#222222]">
      <div className="choppy-skeleton h-[14px] w-[170px] rounded-[7px] bg-[#222222]" />
      <div className="choppy-skeleton h-[10px] w-[110px] rounded-[5px] bg-[#222222]" />
    </div>
  );
}

function ListRow({
  item,
  type, // "reminder" | "money"
  isConfirming,
  onMarkDone,
  onStartRemove,
  onConfirmRemove,
  onCancelRemove,
}) {
  const confirmText =
    type === "money" ? `Delete ${item.title}’s ${item.value}?` : "Remove?";

  const pauseTimerRef = useRef(null);

  useEffect(() => {
    if (!isConfirming) return;
    pauseTimerRef.current = false;
    let remaining = 3000;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      const dt = now - last;
      last = now;
      if (pauseTimerRef.current) return;
      remaining -= dt;
      if (remaining <= 0) {
        clearInterval(timer);
        onCancelRemove?.();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [isConfirming, onCancelRemove]);

  return (
    <div
      className={`flex w-full items-center gap-[12px] border-b border-[#222222] py-[10px] transition-[opacity,filter] duration-200 ${
        item.done ? "opacity-55 grayscale" : ""
      }`}
    >
      {type === "reminder" && (
        <button
          type="button"
          onClick={() => onMarkDone?.(item.id)}
          aria-pressed={Boolean(item.done)}
          aria-label={
            item.done ? `Mark ${item.title} not done` : `Mark ${item.title} done`
          }
          className="relative flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 transition-transform active:scale-[0.9]"
        >
          {item.done ? (
            <span
              aria-hidden="true"
              className="flex h-[24px] w-[24px] scale-100 items-center justify-center rounded-full border-[2px] border-[#8a8a8a] bg-[#8a8a8a] transition-transform duration-200"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.5 7.2L5.5 10.2L11.5 3.8"
                  stroke="#000000"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          ) : (
            <img
              src="/assets/mark-done.svg"
              alt=""
              width={44}
              height={44}
              className="block h-[44px] w-[44px]"
            />
          )}
        </button>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p
          className={`w-full text-[17px] font-semibold leading-[22px] [word-break:break-word] ${
            item.done ? "text-[#8a8a8a] line-through" : "text-white"
          }`}
        >
          {item.title}
        </p>
        <p
          className={`w-full text-[14px] font-medium leading-[20px] [word-break:break-word] ${
            item.done
              ? "text-[#8a8a8a]"
              : item.overdue
                ? "text-[#ff8a80]"
                : "text-[#8a8a8a]"
          }`}
        >
          {item.detail}
          {item.pending ? " · Syncing…" : ""}
        </p>
      </div>

      {!isConfirming && type === "money" && (
        <p
          key={item.value}
          className="shrink-0 text-[17px] font-semibold tabular-nums leading-[22px] text-white transition-opacity duration-200"
        >
          {item.value}
        </p>
      )}

      {isConfirming ? (
        <button
          type="button"
          onClick={() => onConfirmRemove?.(item.id, type)}
          onFocus={() => {
            pauseTimerRef.current = true;
          }}
          onBlur={() => {
            pauseTimerRef.current = false;
          }}
          className="flex h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[22px] border-0 bg-[#d93025] px-[14px] text-[15px] font-semibold leading-[20px] text-white transition-transform active:scale-[0.94]"
        >
          {confirmText}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onStartRemove?.(item.id)}
          aria-label={`Remove ${item.title}`}
          className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 transition-transform active:scale-[0.9]"
        >
          <img
            src="/assets/remove-icon.svg"
            alt=""
            width={44}
            height={44}
            className="block h-[44px] w-[44px]"
          />
        </button>
      )}
    </div>
  );
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function OverviewPanel({
  open,
  hidden = false,
  compact = false,
  mode = "default", // default | empty | offline | loading | blocked
  reminders = [],
  money = [],
  confirmRemoveId = null,
  notificationsState = "on", // on | prompt | blocked
  glowEnabled = true,
  onToggleGlow,
  prefs = { soundEnabled: true, hapticsEnabled: true, reducedMotion: false },
  onTogglePref,
  toast = null,
  onOpen,
  onClose,
  onSnapFeedback,
  onRetry,
  onMarkDone,
  onStartRemove,
  onConfirmRemove,
  onCancelRemove,
  onTurnOnNotifications,
  onToastAction,
  onToastExpire,
}) {
  const osReducedMotion = useReducedMotion();
  const prefersReducedMotion = osReducedMotion || Boolean(prefs?.reducedMotion);
  const sheetRef = useRef(null);
  const backdropRef = useRef(null);
  const captionRef = useRef(null);
  const contentRef = useRef(null);
  const handleRef = useRef(null);

  // "collapsed" | "half" | "expanded"
  const [snap, setSnap] = useState(open ? "expanded" : "collapsed");
  const [halfOffsetY, setHalfOffsetY] = useState(null);
  const snapRef = useRef(snap);
  const isActive = snap !== "collapsed";

  // Measured geometry in px (kept in ref so drag runs at 60-120fps without re-renders)
  const metricsRef = useRef({
    sheetHeight: 0,
    expandedY: 0,
    halfY: 0,
    collapsedY: 0,
    measured: false,
  });

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startClientY: 0,
    startSheetY: 0,
    currentY: 0,
    lastClientY: 0,
    lastTime: 0,
    velocityY: 0,
    moved: false,
  });

  const collapsedHeight = compact ? 76 : 102;

  const getSnapY = useCallback((targetSnap) => {
    const m = metricsRef.current;
    if (targetSnap === "expanded") return m.expandedY;
    if (targetSnap === "half") return m.halfY;
    return m.collapsedY;
  }, []);

  const applyVisualState = useCallback((y, animate = false) => {
    const sheet = sheetRef.current;
    const backdrop = backdropRef.current;
    const caption = captionRef.current;
    const content = contentRef.current;
    const m = metricsRef.current;

    if (!sheet) return;

    const transition =
      animate && !prefersReducedMotion
        ? `transform ${SNAP_DURATION_MS}ms ${SNAP_EASING}, background-color ${SNAP_DURATION_MS}ms ${SNAP_EASING}`
        : "none";

    sheet.style.transition = transition;
    sheet.style.transform = `translate3d(0, ${y}px, 0)`;

    const range = Math.max(1, m.collapsedY - m.expandedY);
    const progress = clamp((m.collapsedY - y) / range, 0, 1);

    // Smoothly transition sheet surface from transparent/black at collapsed to #111111
    const surfaceAlpha = clamp((m.collapsedY - y) / 48, 0, 1);
    sheet.style.backgroundColor = `rgba(17, 17, 17, ${surfaceAlpha})`;

    if (backdrop) {
      backdrop.style.transition =
        animate && !prefersReducedMotion
          ? `opacity ${SNAP_DURATION_MS}ms ${SNAP_EASING}`
          : "none";
      backdrop.style.opacity = String(progress);
    }

    if (caption) {
      const captionOpacity = clamp(1 - (m.collapsedY - y) / 56, 0, 1);
      caption.style.transition =
        animate && !prefersReducedMotion
          ? `opacity 200ms ${SNAP_EASING}`
          : "none";
      caption.style.opacity = String(captionOpacity);
    }

    if (content) {
      const contentOpacity = clamp((m.collapsedY - y - 16) / 64, 0, 1);
      content.style.transition =
        animate && !prefersReducedMotion
          ? `opacity 200ms ${SNAP_EASING}`
          : "none";
      content.style.opacity = String(contentOpacity);
    }
  }, [prefersReducedMotion]);

  const commitSnap = useCallback(
    (nextSnap, { animate = true, notify = true } = {}) => {
      const prevSnap = snapRef.current;
      snapRef.current = nextSnap;
      setSnap(nextSnap);

      if (metricsRef.current.measured) {
        applyVisualState(getSnapY(nextSnap), animate);
      }

      if (notify) {
        if (prevSnap !== nextSnap) {
          onSnapFeedback?.(nextSnap, prevSnap);
        }
        if (prevSnap === "collapsed" && nextSnap !== "collapsed") {
          onOpen?.();
        } else if (prevSnap !== "collapsed" && nextSnap === "collapsed") {
          onClose?.();
        }
      }
    },
    [applyVisualState, getSnapY, onOpen, onClose, onSnapFeedback]
  );

  // Measure sheet height on mount and resize (supports 100dvh, rotation, demo frame switching)
  useEffect(() => {
    if (hidden) return;
    const sheet = sheetRef.current;
    if (!sheet) return;

    const measure = () => {
      const rect = sheet.getBoundingClientRect();
      const sheetHeight = rect.height;
      if (sheetHeight <= 0) return;

      const expandedY = 0;
      const collapsedY = Math.max(0, Math.round(sheetHeight - collapsedHeight));
      const halfY = Math.round(collapsedY * 0.45);

      metricsRef.current = {
        sheetHeight,
        expandedY,
        halfY,
        collapsedY,
        measured: true,
      };
      setHalfOffsetY(halfY);

      if (!dragRef.current.active) {
        applyVisualState(getSnapY(snapRef.current), false);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sheet);
    return () => ro.disconnect();
  }, [hidden, collapsedHeight, applyVisualState, getSnapY]);

  // Sync with external `open` prop changes (e.g. demo screen explorer)
  useEffect(() => {
    if (open && snapRef.current === "collapsed") {
      commitSnap("expanded", { animate: true, notify: false });
    } else if (!open && snapRef.current !== "collapsed") {
      commitSnap("collapsed", { animate: true, notify: false });
    }
  }, [open, commitSnap]);

  // Escape key closes sheet smoothly
  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        commitSnap("collapsed", { animate: true, notify: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isActive, commitSnap]);

  // Prevent background scrolling when sheet is active
  useEffect(() => {
    if (!isActive) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isActive]);

  // Resolve target snap position after drag ends:
  // A small drag down from the top closes fully to collapsed (no getting stuck in between).
  const resolveTargetSnap = useCallback((currentY, velocityY, startSnap) => {
    const { expandedY, collapsedY } = metricsRef.current;

    if (startSnap === "expanded") {
      // Even a little drag or swipe down closes the sheet all the way down
      if (currentY - expandedY >= 48 || velocityY >= 220) {
        return "collapsed";
      }
      return "expanded";
    }

    if (startSnap === "collapsed") {
      // Drag or swipe up opens the sheet cleanly to the top
      if (collapsedY - currentY >= 48 || velocityY <= -220) {
        return "expanded";
      }
      return "collapsed";
    }

    // Fallback if ever starting from half
    if (velocityY >= 220 || currentY >= (expandedY + collapsedY) * 0.45) {
      return "collapsed";
    }
    return "expanded";
  }, []);

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!metricsRef.current.measured) return;

    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    const startSheetY = getSnapY(snapRef.current);
    const now = performance.now();

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientY: e.clientY,
      startSheetY,
      currentY: startSheetY,
      lastClientY: e.clientY,
      lastTime: now,
      velocityY: 0,
      moved: false,
    };

    applyVisualState(startSheetY, false);
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;

    e.stopPropagation();

    const deltaY = e.clientY - d.startClientY;
    if (Math.abs(deltaY) >= DRAG_THRESHOLD_PX) {
      d.moved = true;
    }

    const { expandedY, collapsedY } = metricsRef.current;
    const rawY = d.startSheetY + deltaY;

    // Gentle rubber-band resistance past bounds
    let nextY = rawY;
    if (rawY < expandedY) {
      nextY = expandedY + (rawY - expandedY) * 0.18;
    } else if (rawY > collapsedY) {
      nextY = collapsedY + (rawY - collapsedY) * 0.25;
    }

    const now = performance.now();
    const dt = now - d.lastTime;
    if (dt > 0) {
      const instVelocity = ((e.clientY - d.lastClientY) / dt) * 1000;
      d.velocityY = d.velocityY * 0.4 + instVelocity * 0.6;
      d.lastClientY = e.clientY;
      d.lastTime = now;
    }

    d.currentY = nextY;
    applyVisualState(nextY, false);
  };

  const finishDrag = (e, cancelled = false) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }

    const startSnap = snapRef.current;
    const { currentY, velocityY, moved } = d;
    d.active = false;
    d.pointerId = null;

    if (cancelled || !moved) {
      // Do NOT instantly open or close on tap/click; smoothly settle back
      commitSnap(startSnap, { animate: true, notify: false });
      return;
    }

    const nextSnap = resolveTargetSnap(currentY, velocityY, startSnap);
    commitSnap(nextSnap, { animate: true, notify: true });
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (snapRef.current === "collapsed") commitSnap("half", { animate: true, notify: true });
      else if (snapRef.current === "half") commitSnap("expanded", { animate: true, notify: true });
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (snapRef.current === "expanded") commitSnap("half", { animate: true, notify: true });
      else if (snapRef.current === "half") commitSnap("collapsed", { animate: true, notify: true });
    }
  };

  if (hidden) return null;

  return (
    <>
      {/* Backdrop — blocks background touches/scrolling when sheet is active */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => {
          if (!isActive) return;
          if (confirmRemoveId) {
            onCancelRemove?.();
          } else {
            commitSnap("collapsed", { animate: true, notify: true });
          }
        }}
        style={{
          opacity: snap === "expanded" ? 1 : snap === "half" ? 0.55 : 0,
        }}
        className={`absolute inset-0 z-25 bg-black/55 ${
          isActive ? "pointer-events-auto touch-none" : "pointer-events-none"
        }`}
      />

      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal={isActive ? "true" : undefined}
        aria-label="Reminders and money"
        onClick={(e) => {
          // Dismiss confirm-remove if user clicks anywhere else inside panel
          if (confirmRemoveId && !e.target.closest("button")) {
            onCancelRemove?.();
          }
        }}
        style={{
          transform:
            snap === "expanded"
              ? "translate3d(0, 0px, 0)"
              : snap === "half"
                ? halfOffsetY != null
                  ? `translate3d(0, ${halfOffsetY}px, 0)`
                  : "translate3d(0, 45%, 0)"
                : `translate3d(0, calc(100% - ${collapsedHeight}px), 0)`,
          backgroundColor:
            snap === "collapsed" ? "rgba(17, 17, 17, 0)" : "rgba(17, 17, 17, 1)",
        }}
        className="absolute inset-x-0 bottom-0 top-[max(44px,calc(env(safe-area-inset-top,0px)+12px))] z-30 flex flex-col overflow-hidden overscroll-none rounded-t-[24px] outline-none will-change-transform focus:outline-none focus-visible:outline-none"
      >
        {/* Drag Handle — touch-action: none ONLY on the handle */}
        <div
          ref={handleRef}
          role="slider"
          tabIndex={0}
          data-sheet-handle=""
          aria-label="Drag reminders and money sheet"
          aria-valuemin={0}
          aria-valuemax={2}
          aria-valuenow={snap === "collapsed" ? 0 : snap === "half" ? 1 : 2}
          aria-valuetext={snap}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onKeyDown={handleKeyDown}
          className={`flex w-full shrink-0 cursor-grab touch-none select-none flex-col items-center bg-transparent outline-none active:cursor-grabbing focus:outline-none focus-visible:outline-none ${
            isActive ? "h-[52px] justify-center" : "h-[64px] pt-[8px]"
          }`}
        >
          <span
            aria-hidden="true"
            className="block h-[5px] w-[44px] rounded-[2.5px] bg-[#8a8a8a]"
          />
          <span
            ref={captionRef}
            style={{ opacity: snap === "collapsed" ? 1 : 0 }}
            className={`mt-[9px] w-full text-center text-[14px] font-medium leading-[20px] text-[#8a8a8a] ${
              isActive ? "pointer-events-none hidden" : "block"
            }`}
          >
            Slide up for reminders and money
          </span>
        </div>

        {/* Independent scrollable content */}
        <div
          ref={contentRef}
          style={{ opacity: snap === "collapsed" ? 0 : 1 }}
          className={`choppy-scroll flex-1 overscroll-contain px-[24px] pb-[calc(96px+env(safe-area-inset-bottom,0px))] pt-[4px] ${
            isActive
              ? "pointer-events-auto touch-pan-y overflow-y-auto"
              : "pointer-events-none overflow-hidden"
          }`}
        >
          {mode === "offline" ? (
            <div className="flex flex-col items-start gap-[4px]">
              <h2 className="text-[20px] font-bold leading-[26px] text-white">
                Can’t reach the server
              </h2>
              <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                Your reminders and money are safe. They’ll show here once you’re
                connected.
              </p>
              <div className="pt-[10px]">
                <button
                  type="button"
                  onClick={onRetry}
                  className="flex h-[44px] cursor-pointer items-center justify-center rounded-[22px] border-0 bg-[#0759f5] px-[16px] text-[15px] font-semibold leading-[20px] text-white"
                >
                  Try again
                </button>
              </div>
            </div>
          ) : mode === "loading" ? (
            <div className="flex flex-col gap-[28px]">
              <div className="flex flex-col">
                <h2 className="mb-[4px] text-[20px] font-bold leading-[26px] text-white">
                  Reminders
                </h2>
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
              </div>
              <div className="flex flex-col">
                <h2 className="mb-[4px] text-[20px] font-bold leading-[26px] text-white">
                  Money
                </h2>
                <SkeletonRow />
                <SkeletonRow />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-[28px]">
              {/* Reminders */}
              <section className="flex flex-col gap-[4px]">
                <h2 className="text-[20px] font-bold leading-[26px] text-white">
                  Reminders
                </h2>
                {reminders.length === 0 ? (
                  <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                    Nothing to do. Tell Choppy “remind me to…”
                  </p>
                ) : (
                  reminders.map((item) => (
                    <ListRow
                      key={item.id}
                      item={item}
                      type="reminder"
                      isConfirming={confirmRemoveId === item.id}
                      onMarkDone={onMarkDone}
                      onStartRemove={onStartRemove}
                      onConfirmRemove={onConfirmRemove}
                      onCancelRemove={onCancelRemove}
                    />
                  ))
                )}
              </section>

              {/* Money */}
              <section className="flex flex-col gap-[4px]">
                <h2 className="text-[20px] font-bold leading-[26px] text-white">
                  Money
                </h2>
                {money.length === 0 ? (
                  <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                    All settled up. Tell Choppy “Alex owes me 250”.
                  </p>
                ) : (
                  money.map((item) => (
                    <ListRow
                      key={item.id}
                      item={item}
                      type="money"
                      isConfirming={confirmRemoveId === item.id}
                      onStartRemove={onStartRemove}
                      onConfirmRemove={onConfirmRemove}
                      onCancelRemove={onCancelRemove}
                    />
                  ))
                )}
              </section>

              {/* Notifications */}
              <section className="flex flex-col gap-[4px]">
                <h2 className="text-[20px] font-bold leading-[26px] text-white">
                  Notifications
                </h2>
                {notificationsState === "prompt" ? (
                  <div className="flex items-center justify-between gap-[12px]">
                    <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                      Get a nudge when something is due
                    </p>
                    <button
                      type="button"
                      onClick={onTurnOnNotifications}
                      className="flex h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[22px] border-0 bg-[#0759f5] px-[16px] text-[15px] font-semibold leading-[20px] text-white"
                    >
                      Turn on
                    </button>
                  </div>
                ) : notificationsState === "blocked" ? (
                  <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                    Blocked. Allow notifications for Choppy in your phone’s
                    settings, then come back.
                  </p>
                ) : (
                  <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                    On
                  </p>
                )}
              </section>

                {/* Speaking glow toggle */}
                <section className="flex flex-col gap-[20px] border-t border-[#222222] pt-[20px]">
                  <div className="flex items-center justify-between gap-[12px]">
                    <div className="flex flex-col gap-[2px]">
                      <h2 className="text-[17px] font-semibold leading-[22px] text-white">
                        Speaking glow
                      </h2>
                      <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                        {glowEnabled ? "On while listening" : "Off"}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={glowEnabled}
                      aria-label="Toggle speaking glow"
                      onClick={onToggleGlow}
                      className={`relative flex h-[32px] w-[52px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[3px] transition-[background-color,transform] active:scale-[0.94] ${
                        glowEnabled ? "bg-[#0759f5]" : "bg-[#3a3a3a]"
                      }`}
                    >
                      <span
                        className={`block h-[26px] w-[26px] rounded-full bg-white transition-transform ${
                          glowEnabled ? "translate-x-[20px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Sound effects toggle */}
                  <div className="flex items-center justify-between gap-[12px]">
                    <div className="flex flex-col gap-[2px]">
                      <h2 className="text-[17px] font-semibold leading-[22px] text-white">
                        Sound effects
                      </h2>
                      <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                        {prefs.soundEnabled ? "On" : "Off"}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={prefs.soundEnabled}
                      aria-label="Toggle sound effects"
                      onClick={() => onTogglePref?.("soundEnabled")}
                      className={`relative flex h-[32px] w-[52px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[3px] transition-[background-color,transform] active:scale-[0.94] ${
                        prefs.soundEnabled ? "bg-[#0759f5]" : "bg-[#3a3a3a]"
                      }`}
                    >
                      <span
                        className={`block h-[26px] w-[26px] rounded-full bg-white transition-transform ${
                          prefs.soundEnabled ? "translate-x-[20px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Haptic feedback toggle */}
                  <div className="flex items-center justify-between gap-[12px]">
                    <div className="flex flex-col gap-[2px]">
                      <h2 className="text-[17px] font-semibold leading-[22px] text-white">
                        Haptic feedback
                      </h2>
                      <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                        {prefs.hapticsEnabled ? "On" : "Off"}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={prefs.hapticsEnabled}
                      aria-label="Toggle haptic feedback"
                      onClick={() => onTogglePref?.("hapticsEnabled")}
                      className={`relative flex h-[32px] w-[52px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[3px] transition-[background-color,transform] active:scale-[0.94] ${
                        prefs.hapticsEnabled ? "bg-[#0759f5]" : "bg-[#3a3a3a]"
                      }`}
                    >
                      <span
                        className={`block h-[26px] w-[26px] rounded-full bg-white transition-transform ${
                          prefs.hapticsEnabled ? "translate-x-[20px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Reduced motion toggle */}
                  <div className="flex items-center justify-between gap-[12px]">
                    <div className="flex flex-col gap-[2px]">
                      <h2 className="text-[17px] font-semibold leading-[22px] text-white">
                        Reduced motion
                      </h2>
                      <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                        {prefs.reducedMotion ? "On" : "Off"}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={prefs.reducedMotion}
                      aria-label="Toggle reduced motion"
                      onClick={() => onTogglePref?.("reducedMotion")}
                      className={`relative flex h-[32px] w-[52px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[3px] transition-[background-color,transform] active:scale-[0.94] ${
                        prefs.reducedMotion ? "bg-[#0759f5]" : "bg-[#3a3a3a]"
                      }`}
                    >
                      <span
                        className={`block h-[26px] w-[26px] rounded-full bg-white transition-transform ${
                          prefs.reducedMotion ? "translate-x-[20px]" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </section>
            </div>
          )}
        </div>

        {/* Bottom Undo / error toast */}
        <AnimatePresence>
          {isActive && toast && (
            <div className="absolute inset-x-[24px] bottom-[calc(34px+env(safe-area-inset-bottom,0px))] z-40">
              <UndoToast
                text={toast.text}
                buttonLabel={toast.button}
                reducedMotion={prefersReducedMotion}
                onAction={onToastAction}
                onExpire={onToastExpire}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
