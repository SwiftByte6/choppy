"use client";

import { useRef, useState } from "react";

export default function PanelOpener({ onOpen, openerRef }) {
  const startYRef = useRef(null);
  const openedRef = useRef(false);
  const [pullY, setPullY] = useState(0);

  const begin = (clientY) => {
    startYRef.current = clientY;
    openedRef.current = false;
    setPullY(0);
  };

  const move = (clientY) => {
    if (startYRef.current == null || openedRef.current) return;
    const deltaY = clientY - startYRef.current; // negative = dragged up
    if (deltaY < 0) {
      const clamped = Math.max(deltaY, -48);
      setPullY(clamped);
      if (deltaY <= -24) {
        openedRef.current = true;
        startYRef.current = null;
        setPullY(0);
        onOpen?.();
      }
    }
  };

  const end = () => {
    startYRef.current = null;
    setPullY(0);
  };

  return (
    <div
      ref={openerRef}
      role="button"
      tabIndex={0}
      aria-label="Open reminders and money"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        begin(e.clientY);
      }}
      onPointerMove={(e) => move(e.clientY)}
      onPointerUp={end}
      onPointerCancel={end}
      onTouchStart={(e) => {
        if (e.touches?.[0]) begin(e.touches[0].clientY);
      }}
      onTouchMove={(e) => {
        if (e.touches?.[0]) move(e.touches[0].clientY);
      }}
      onTouchEnd={end}
      onTouchCancel={end}
      onClick={() => {
        if (!openedRef.current) onOpen?.();
        openedRef.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen?.();
        }
      }}
      style={{
        transform: pullY ? `translateY(${pullY}px)` : undefined,
        transition: startYRef.current == null ? "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
      }}
      className="relative flex h-[64px] w-full cursor-grab touch-none select-none flex-col items-center bg-transparent pt-[8px] will-change-transform active:cursor-grabbing focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#0759f5]"
    >
      <span
        aria-hidden="true"
        className="block h-[5px] w-[44px] rounded-[2.5px] bg-[#8a8a8a]"
      />
      <span className="mt-[9px] w-full text-center text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
        Slide up for reminders and money
      </span>
    </div>
  );
}
