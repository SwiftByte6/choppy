"use client";

import { useEffect, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
} from "framer-motion";
import UndoToast from "./UndoToast";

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
          className="relative flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0"
        >
          {item.done ? (
            <span
              aria-hidden="true"
              className="flex h-[24px] w-[24px] items-center justify-center rounded-full border-[2px] border-[#8a8a8a] bg-[#8a8a8a]"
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
        </p>
      </div>

      {!isConfirming && type === "money" && (
        <p className="shrink-0 text-[17px] font-semibold leading-[22px] text-white">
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
          className="flex h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[22px] border-0 bg-[#d93025] px-[14px] text-[15px] font-semibold leading-[20px] text-white"
        >
          {confirmText}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onStartRemove?.(item.id)}
          aria-label={`Remove ${item.title}`}
          className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0"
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

export default function OverviewPanel({
  open,
  mode = "default", // default | empty | offline | loading | blocked
  reminders = [],
  money = [],
  confirmRemoveId = null,
  notificationsState = "on", // on | prompt | blocked
  glowEnabled = true,
  onToggleGlow,
  toast = null,
  onClose,
  onRetry,
  onMarkDone,
  onStartRemove,
  onConfirmRemove,
  onCancelRemove,
  onTurnOnNotifications,
  onToastAction,
  onToastExpire,
}) {
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const handleRef = useRef(null);
  const wasDraggedRef = useRef(false);

  useEffect(() => {
    if (open && handleRef.current) {
      handleRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Tapping anywhere outside the panel closes it */}
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              if (confirmRemoveId) {
                onCancelRemove?.();
              } else {
                onClose?.();
              }
            }}
            className="absolute inset-0 z-25 bg-black/55"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Reminders and money"
            initial={prefersReducedMotion ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={prefersReducedMotion ? undefined : { y: "100%" }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 380,
                    damping: 36,
                    mass: 0.85,
                  }
            }
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.55 }}
            dragMomentum={false}
            onDragStart={() => {
              wasDraggedRef.current = true;
            }}
            onDragEnd={(_, info) => {
              if (info.offset.y >= 65 || info.velocity.y > 420) {
                onClose?.();
              }
              setTimeout(() => {
                wasDraggedRef.current = false;
              }, 120);
            }}
            onClick={(e) => {
              // Dismiss confirm-remove if user clicks anywhere else inside panel
              if (confirmRemoveId && !e.target.closest("button")) {
                onCancelRemove?.();
              }
            }}
            className="absolute inset-x-0 bottom-0 top-[68px] z-30 flex flex-col overflow-hidden overscroll-none rounded-t-[24px] bg-[#111111] will-change-transform"
          >
          {/* Close handle (52px tall) — drag smoothly from here without scrolling list */}
          <button
            ref={handleRef}
            type="button"
            onPointerDown={(e) => {
              wasDraggedRef.current = false;
              dragControls.start(e);
            }}
            onClick={() => {
              if (!wasDraggedRef.current) onClose?.();
            }}
            aria-label="Close reminders and money"
            className="flex h-[52px] w-full shrink-0 cursor-grab touch-none select-none items-center justify-center border-0 bg-transparent p-0 active:cursor-grabbing"
          >
            <span className="block h-[5px] w-[44px] rounded-[2.5px] bg-[#8a8a8a]" />
          </button>

          {/* Scrollable content — leave 80px at end so Undo never covers last row */}
          <div className="choppy-scroll flex-1 overflow-y-auto overscroll-contain touch-pan-y px-[24px] pb-[96px] pt-[4px]">
            {mode === "offline" ? (
              <div className="flex flex-col items-start gap-[4px]">
                <h2 className="text-[20px] font-bold leading-[26px] text-white">
                  Can’t reach the server
                </h2>
                <p className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                  Your reminders and money are safe. They’ll show here once
                  you’re connected.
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
                <section className="flex items-center justify-between gap-[12px] border-t border-[#222222] pt-[20px]">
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
                    className={`relative flex h-[32px] w-[52px] shrink-0 cursor-pointer items-center rounded-full border-0 p-[3px] transition-colors ${
                      glowEnabled ? "bg-[#0759f5]" : "bg-[#3a3a3a]"
                    }`}
                  >
                    <span
                      className={`block h-[26px] w-[26px] rounded-full bg-white transition-transform ${
                        glowEnabled ? "translate-x-[20px]" : "translate-x-0"
                      }`}
                    />
                  </button>
                </section>
              </div>
            )}
          </div>

          {/* Bottom Undo / error toast */}
          <AnimatePresence>
            {toast && (
              <div className="absolute inset-x-[24px] bottom-[34px] z-40">
                <UndoToast
                  text={toast.text}
                  buttonLabel={toast.button}
                  onAction={onToastAction}
                  onExpire={onToastExpire}
                />
              </div>
            )}
          </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
