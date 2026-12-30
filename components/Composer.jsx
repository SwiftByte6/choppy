"use client";

import { useEffect, useRef } from "react";

export default function Composer({
  value,
  onChange,
  onSend,
  onClose,
  autoFocus = true,
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  // Grow up to 4 lines, then scroll
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "24px";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [value]);

  const trimmed = value.trim();
  const canSend = trimmed.length > 0;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSend();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="flex w-full items-end gap-[16px] px-[16px]">
      <button
        type="button"
        onClick={onClose}
        aria-label="Back to voice"
        className="mb-[4px] flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[22px] border-0 bg-[#222222] transition-transform active:scale-[0.94]"
      >
        <img
          src="/assets/back-to-voice.svg"
          alt=""
          width={18}
          height={18}
          className="block h-[18px] w-[18px]"
        />
      </button>

      <div className="flex min-h-[52px] flex-1 select-none items-end gap-[8px] rounded-[26px] bg-[#222222] py-[4px] pl-[20px] pr-[4px]">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Choppy"
          aria-label="Message Choppy"
          className="choppy-scroll my-[10px] max-h-[96px] min-h-[24px] flex-1 resize-none border-0 bg-transparent text-[17px] font-semibold leading-[22px] text-white placeholder-[#8a8a8a] selection:bg-transparent focus:outline-none focus-visible:outline-none"
        />

        <button
          type="button"
          onClick={() => canSend && onSend()}
          disabled={!canSend}
          aria-label="Send message"
          className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[22px] border-0 bg-[#0759f5] transition-[opacity,transform] active:scale-[0.93] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <img
            src="/assets/send-icon.svg"
            alt=""
            width={22}
            height={22}
            className="block h-[22px] w-[22px]"
          />
        </button>
      </div>
    </div>
  );
}
