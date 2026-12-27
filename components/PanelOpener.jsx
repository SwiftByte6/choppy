"use client";

import { useRef } from "react";

export default function PanelOpener({ onOpen, openerRef }) {
  const startYRef = useRef(null);

  const handlePointerDown = (e) => {
    startYRef.current = e.clientY;
  };

  const handlePointerUp = (e) => {
    if (startYRef.current == null) return;
    const deltaY = startYRef.current - e.clientY;
    startYRef.current = null;
    if (deltaY >= 60) {
      onOpen?.();
    }
  };

  return (
    <button
      ref={openerRef}
      type="button"
      onClick={onOpen}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      aria-label="Open reminders and money"
      className="relative flex h-[52px] w-full cursor-pointer flex-col items-center border-0 bg-transparent p-0 pt-[6px] focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-[#0759f5]"
    >
      <span
        aria-hidden="true"
        className="block h-[5px] w-[40px] rounded-[2.5px] bg-[#8a8a8a]"
      />
      <span className="mt-[9px] w-full text-center text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
        Slide up for reminders and money
      </span>
    </button>
  );
}
