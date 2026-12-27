"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ChoppyEyes from "./ChoppyEyes";
import ChatStream from "./ChatStream";
import MicButton from "./MicButton";
import Composer from "./Composer";
import UndoToast from "./UndoToast";
import PanelOpener from "./PanelOpener";
import OverviewPanel from "./OverviewPanel";
import SpeakingGlow from "./SpeakingGlow";
import {
  ALL_SCREENS,
  DEFAULT_MONEY,
  DEFAULT_REMINDERS,
  MANY_MONEY,
  MANY_REMINDERS,
} from "@/lib/screens";

function generateReply(input) {
  const lower = input.toLowerCase();
  if (lower.includes("owes me") || lower.includes("i owe")) {
    return {
      outcome: "saved",
      text: `Noted: ${input.trim()}.`,
      addMoney: {
        id: `mon-${Date.now()}`,
        title: input.trim().split(" ")[0] || "Friend",
        detail: lower.includes("owes me") ? "Owes you" : "You owe",
        value: (input.match(/\d+/) || ["100"])[0],
      },
    };
  }
  if (lower.includes("remind") || lower.includes("buy") || lower.includes("call")) {
    if (!/\d/.test(lower) && lower.includes("call")) {
      return { outcome: "question", text: "What time?" };
    }
    return {
      outcome: "saved",
      text: `Got it: ${input.trim().replace(/^remind me to\s+/i, "")}.`,
      addReminder: {
        id: `rem-${Date.now()}`,
        title: input.trim().replace(/^remind me to\s+/i, ""),
        detail: "Today, 6:00 PM",
        done: false,
      },
    };
  }
  if (lower.includes("what do i have") || lower.includes("today")) {
    return {
      outcome: "answer",
      text: "Call mom today at 6:00 PM, and pick up the parcel tomorrow at 4:00 PM.",
    };
  }
  return {
    outcome: "answer",
    text: "Got it. Anything else?",
  };
}

export default function ChoppyApp({ demoMode = false }) {
  const prefersReducedMotion = useReducedMotion();
  const openerRef = useRef(null);
  const moodTimerRef = useRef(null);
  const flowTimerRef = useRef(null);
  const removedBackupRef = useRef(null);

  const [activeScreenId, setActiveScreenId] = useState(1);
  const [showExplorer, setShowExplorer] = useState(demoMode);

  // Core interactive state
  const [mood, setMood] = useState("happy");
  const [pokeCount, setPokeCount] = useState(0);
  const [messages, setMessages] = useState(ALL_SCREENS[0].messages);
  const [showExamples, setShowExamples] = useState(true);
  const [micState, setMicState] = useState("idle");
  const [hintMode, setHintMode] = useState("default");
  const [hintText, setHintText] = useState("");
  const [typing, setTyping] = useState(false);
  const [draftText, setDraftText] = useState("");
  const [showMockKeyboard, setShowMockKeyboard] = useState(false);
  const [chatToast, setChatToast] = useState(null);
  const [smallPhone, setSmallPhone] = useState(false);

  // Panel state
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelMode, setPanelMode] = useState("default");
  const [reminders, setReminders] = useState(DEFAULT_REMINDERS);
  const [money, setMoney] = useState(DEFAULT_MONEY);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);
  const [notificationsState, setNotificationsState] = useState("on");
  const [panelToast, setPanelToast] = useState(null);
  const [glowEnabled, setGlowEnabled] = useState(true);

  // Keep mobile keyboard offset via visualViewport (per Figma dev notes)
  const [viewportOffset, setViewportOffset] = useState(0);
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!vv) return;
    const update = () => {
      const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setViewportOffset(offset);
    };
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  const clearTimers = () => {
    if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
    if (flowTimerRef.current) clearTimeout(flowTimerRef.current);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const setTemporaryMood = useCallback((nextMood, durationMs) => {
    setMood(nextMood);
    if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
    moodTimerRef.current = setTimeout(() => {
      setMood((curr) => (curr === nextMood ? "idle" : curr));
    }, durationMs);
  }, []);

  // Load any of the 27 Figma screens accurately
  const applyScreen = useCallback(
    (screenId) => {
      const screen = ALL_SCREENS.find((s) => s.id === screenId);
      if (!screen) return;

      clearTimers();
      setActiveScreenId(screen.id);
      setSmallPhone(Boolean(screen.smallPhone));
      setTyping(Boolean(screen.typing));
      setDraftText(screen.draftText || "");
      setShowMockKeyboard(Boolean(screen.showMockKeyboard));
      setMessages(screen.messages || []);
      setShowExamples(Boolean(screen.showExamples));
      setMicState(screen.micState || "idle");
      setHintMode(screen.hintMode || "default");
      setHintText(screen.hintText || "");
      setChatToast(screen.chatToast || null);
      setPanelOpen(Boolean(screen.panelOpen));
      setPanelMode(screen.panelMode || "default");
      setConfirmRemoveId(screen.confirmRemoveId || null);
      setNotificationsState(screen.notificationsState || "on");
      setPanelToast(screen.panelToast || null);

      if (screen.panelMode === "empty") {
        setReminders([]);
        setMoney([]);
      } else if (screen.panelMode === "many") {
        setReminders(MANY_REMINDERS);
        setMoney(MANY_MONEY);
      } else if (screen.removedId) {
        setReminders(DEFAULT_REMINDERS);
        setMoney(DEFAULT_MONEY.filter((m) => m.id !== screen.removedId));
      } else {
        setReminders(DEFAULT_REMINDERS);
        setMoney(DEFAULT_MONEY);
      }

      if (screen.id === 1) {
        setTemporaryMood("happy", 2500);
      } else if (screen.id === 5) {
        setTemporaryMood("happy", 2000);
      } else if (screen.id === 7) {
        setPokeCount((c) => c + 1);
        setTemporaryMood("angry", 2000);
      } else {
        setMood(screen.mood || "idle");
      }
    },
    [setTemporaryMood]
  );

  // Initial happy eyes for 2.5s on first launch
  useEffect(() => {
    moodTimerRef.current = setTimeout(() => {
      setMood("idle");
    }, 2500);
  }, []);

  const submitMessage = useCallback(
    (rawText) => {
      const text = rawText.trim();
      if (!text) return;

      setShowExamples(false);
      setTyping(false);
      setShowMockKeyboard(false);
      setDraftText("");
      setChatToast(null);
      setMicState("idle");

      const userId = `u-${Date.now()}`;
      const pendingId = `c-pending-${Date.now()}`;

      setMessages((prev) => [
        ...prev,
        { id: userId, from: "you", text },
        { id: pendingId, from: "choppy", text: "…", isPending: true },
      ]);
      setHintMode("status");
      setHintText("Thinking…");

      flowTimerRef.current = setTimeout(() => {
        const reply = generateReply(text);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === pendingId
              ? { id: `c-${Date.now()}`, from: "choppy", text: reply.text }
              : m
          )
        );
        setHintMode("default");
        setHintText("");

        if (reply.outcome === "saved") {
          setTemporaryMood("happy", 2000);
          setChatToast({ text: "Saved", button: "Undo" });
          if (reply.addReminder) {
            setReminders((prev) => [reply.addReminder, ...prev]);
          }
          if (reply.addMoney) {
            setMoney((prev) => [reply.addMoney, ...prev]);
          }
        }
      }, 900);
    },
    [setTemporaryMood]
  );

  const handlePoke = () => {
    setPokeCount((c) => c + 1);
    setTemporaryMood("angry", 2000);
  };

  const handleMicTap = () => {
    if (micState === "disabled") {
      setMicState("idle");
      setHintMode("default");
      setHintText("");
      return;
    }

    if (micState === "idle") {
      setMicState("preparing");
      setHintMode("status");
      setHintText("Getting ready…");
      flowTimerRef.current = setTimeout(() => {
        setMicState("listening");
        setMood("listening");
        setHintMode("status");
        setHintText("Listening. Tap the wave to send");
      }, 450);
      return;
    }

    if (micState === "listening") {
      setMicState("idle");
      setMood("idle");
      setShowExamples(false);
      const pendingUserId = `up-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        { id: pendingUserId, from: "you", text: "…", isPending: true },
      ]);
      setHintMode("status");
      setHintText("Working out what you said…");

      flowTimerRef.current = setTimeout(() => {
        setMessages((prev) => prev.filter((m) => m.id !== pendingUserId));
        submitMessage("Remind me to call mom at 6");
      }, 750);
    }
  };

  const handleMicCancel = () => {
    clearTimers();
    setMicState("idle");
    setMood("idle");
    setHintMode("default");
    setHintText("");
  };

  const handleChatAction = (action) => {
    if (action === "openTyping") {
      setTyping(true);
      setHintMode("hidden");
    } else if (action === "retry") {
      submitMessage("Alex owes me 250 for the movie");
    } else if (action === "sendPartial") {
      submitMessage("Buy milk later");
    } else if (action === "discardPartial") {
      setMessages((prev) => prev.filter((m) => !m.actions));
    }
  };

  const handleOpenPanel = () => {
    setPanelOpen(true);
  };

  const handleClosePanel = () => {
    setPanelOpen(false);
    setConfirmRemoveId(null);
    setTimeout(() => {
      openerRef.current?.focus();
    }, 50);
  };

  const handleMarkDone = (id) => {
    setReminders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleConfirmRemove = (id, type) => {
    setConfirmRemoveId(null);
    if (type === "reminder") {
      const idx = reminders.findIndex((r) => r.id === id);
      if (idx === -1) return;
      const item = reminders[idx];
      removedBackupRef.current = { type, item, idx };
      setReminders((prev) => prev.filter((r) => r.id !== id));
      setPanelToast({ text: `Removed ${item.title}`, button: "Undo" });
    } else {
      const idx = money.findIndex((m) => m.id === id);
      if (idx === -1) return;
      const item = money[idx];
      removedBackupRef.current = { type, item, idx };
      setMoney((prev) => prev.filter((m) => m.id !== id));
      setPanelToast({ text: `Removed ${item.title}`, button: "Undo" });
    }
  };

  const handlePanelToastAction = () => {
    if (panelMode === "removeFailed") {
      setPanelToast(null);
      setPanelMode("default");
      return;
    }
    const backup = removedBackupRef.current;
    if (backup) {
      if (backup.type === "reminder") {
        setReminders((prev) => {
          const next = [...prev];
          next.splice(backup.idx, 0, backup.item);
          return next;
        });
      } else {
        setMoney((prev) => {
          const next = [...prev];
          next.splice(backup.idx, 0, backup.item);
          return next;
        });
      }
      removedBackupRef.current = null;
    }
    setPanelToast(null);
  };

  const currentScreen =
    ALL_SCREENS.find((s) => s.id === activeScreenId) || ALL_SCREENS[0];

  const categories = ["Core", "Voice states", "Errors", "Panel", "Responsive"];

  return (
    <main
      className={
        demoMode
          ? "flex min-h-dvh w-full flex-col items-center justify-center bg-[#08080a] px-4 py-6 lg:flex-row lg:items-start lg:gap-8"
          : "flex min-h-dvh w-full items-center justify-center bg-black"
      }
    >
      {/* Phone Frame (full-bleed on mobile for /, fixed 393x852 or 320x568 in /demo) */}
      <div className={demoMode ? "flex flex-col items-center" : "flex w-full justify-center"}>
        <div
          className={`relative overflow-hidden bg-black transition-[width,height] duration-300 ${
            demoMode
              ? smallPhone
                ? "h-[568px] w-[320px] rounded-[28px] shadow-[0_0_0_1px_#222,0_24px_80px_rgba(0,0,0,0.85)]"
                : "h-[852px] w-[393px] rounded-[40px] shadow-[0_0_0_1px_#222,0_24px_80px_rgba(0,0,0,0.85)]"
              : "h-dvh w-full max-w-[430px] sm:h-[852px] sm:w-[393px] sm:rounded-[40px] sm:shadow-[0_0_0_1px_#1a1a1a]"
          }`}
          style={{
            paddingBottom: viewportOffset ? `${viewportOffset}px` : undefined,
          }}
        >
          {/* Ambient bottom glow while listening (toggleable) */}
          <SpeakingGlow active={glowEnabled && micState === "listening"} />

          {/* Eyes — fixed box 200x90 so nothing else shifts */}
          <motion.div
            initial={false}
            animate={{
              top: smallPhone ? 72 : typing ? 110 : 183,
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            }
            className="absolute left-1/2 -translate-x-1/2"
          >
            <ChoppyEyes mood={mood} pokeCount={pokeCount} onPoke={handlePoke} />
          </motion.div>

          {/* Main Chat Area */}
          <div
            className={`absolute inset-x-0 z-10 flex flex-col justify-end transition-[bottom] duration-300 ${
              smallPhone
                ? "bottom-[190px]"
                : typing
                  ? showMockKeyboard
                    ? "bottom-[376px]"
                    : "bottom-[96px]"
                  : chatToast
                    ? "bottom-[312px]"
                    : "bottom-[243px]"
            }`}
          >
            <ChatStream
              messages={messages}
              showExamples={showExamples}
              compact={smallPhone}
              onAction={handleChatAction}
              onExampleClick={(phrase) => submitMessage(phrase)}
            />
          </div>

          {/* Chat Undo Toast (Screen 5 / Saved) */}
          <AnimatePresence>
            {!typing && chatToast && (
              <div className="absolute inset-x-[24px] bottom-[231px] z-20">
                <UndoToast
                  text={chatToast.text}
                  buttonLabel={chatToast.button}
                  onAction={() => setChatToast(null)}
                  onExpire={() => setChatToast(null)}
                />
              </div>
            )}
          </AnimatePresence>

          {/* Voice Mic Pill + Hint OR Typing Composer */}
          {typing ? (
            <>
              <div
                className={`absolute inset-x-0 z-20 ${
                  showMockKeyboard ? "bottom-[304px]" : "bottom-[34px]"
                }`}
              >
                <Composer
                  value={draftText}
                  onChange={setDraftText}
                  onSend={() => submitMessage(draftText)}
                  onClose={() => {
                    setTyping(false);
                    setShowMockKeyboard(false);
                    setHintMode("default");
                  }}
                />
              </div>

              {showMockKeyboard && (
                <div className="absolute inset-x-0 bottom-0 flex h-[291px] items-center justify-center bg-[#222222]">
                  <p className="text-[14px] font-medium leading-[20px] text-white/80">
                    iPhone keyboard (system, do not build)
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Mic Button (always 65.6% centered) */}
              <div
                className={`absolute inset-x-0 z-20 flex justify-center ${
                  smallPhone ? "bottom-[110px]" : "bottom-[153px]"
                }`}
              >
                <MicButton
                  state={micState}
                  onTap={handleMicTap}
                  onCancel={handleMicCancel}
                />
              </div>

              {/* Mic Hint / Status line */}
              {hintMode !== "hidden" && (
                <div
                  className={`absolute inset-x-0 z-20 flex h-[44px] items-center justify-center ${
                    smallPhone ? "bottom-[68px]" : "bottom-[109px]"
                  }`}
                >
                  {hintMode === "status" ? (
                    <p
                      role="status"
                      aria-live="polite"
                      className="text-center text-[14px] font-medium leading-[20px] text-[#8a8a8a]"
                    >
                      {hintText}
                    </p>
                  ) : (
                    <div className="flex h-[44px] items-center justify-center">
                      <span className="text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
                        Tap to talk or
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setTyping(true);
                          setHintMode("hidden");
                        }}
                        className="flex h-[44px] cursor-pointer items-center border-0 bg-transparent px-[5px] text-[14px] font-medium leading-[20px] text-white"
                      >
                        type instead
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Panel Opener */}
              <div
                className={`absolute inset-x-0 z-20 ${
                  smallPhone ? "bottom-[12px]" : "bottom-[38px]"
                }`}
              >
                <PanelOpener onOpen={handleOpenPanel} openerRef={openerRef} />
              </div>
            </>
          )}

          {/* Slide-up Panel */}
          <OverviewPanel
            open={panelOpen}
            mode={panelMode}
            reminders={reminders}
            money={money}
            confirmRemoveId={confirmRemoveId}
            notificationsState={notificationsState}
            glowEnabled={glowEnabled}
            onToggleGlow={() => setGlowEnabled((v) => !v)}
            toast={panelToast}
            onClose={handleClosePanel}
            onRetry={() => {
              setPanelMode("default");
              setReminders(DEFAULT_REMINDERS);
              setMoney(DEFAULT_MONEY);
            }}
            onMarkDone={handleMarkDone}
            onStartRemove={(id) => setConfirmRemoveId(id)}
            onConfirmRemove={handleConfirmRemove}
            onCancelRemove={() => setConfirmRemoveId(null)}
            onTurnOnNotifications={() => setNotificationsState("on")}
            onToastAction={handlePanelToastAction}
            onToastExpire={() => setPanelToast(null)}
          />

          {/* iPhone home bar (system indicator) */}
          {!smallPhone && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[8px] left-1/2 z-50 h-[5px] w-[134px] -translate-x-1/2 rounded-[2.5px] bg-white"
            />
          )}
        </div>

        {/* Toggle for Screen Explorer (only in /demo) */}
        {demoMode && (
          <button
            type="button"
            onClick={() => setShowExplorer((v) => !v)}
            className="mt-4 flex h-[36px] cursor-pointer items-center rounded-full border border-[#2a2a2a] bg-[#111111] px-4 text-[13px] font-medium text-[#8a8a8a] hover:text-white lg:hidden"
          >
            {showExplorer ? "Hide Screen Explorer (27)" : "Show Screen Explorer (27)"}
          </button>
        )}
      </div>

      {/* Collapsible Figma Screen & State Explorer (only in /demo) */}
      {demoMode && (
      <aside
        className={`${
          showExplorer ? "flex" : "hidden lg:flex"
        } mt-4 w-full max-w-[440px] flex-col gap-4 rounded-[20px] border border-[#222222] bg-[#111111] p-5 lg:mt-0 lg:max-h-[852px] lg:overflow-y-auto`}
      >
        <div>
          <h1 className="text-[18px] font-bold text-white">
            Choppy — 27 Figma Screens
          </h1>
          <p className="mt-1 text-[13px] leading-[18px] text-[#8a8a8a]">
            Interactive prototype matching the Figma design pixel-for-pixel. Poke
            the eyes, tap the mic, type a message, slide up the panel, or jump to
            any state below.
          </p>
        </div>

        {/* Active screen instructional note */}
        <div className="rounded-[12px] border border-[#222222] bg-black p-3">
          <p className="text-[14px] font-semibold text-white">
            {currentScreen.title}
          </p>
          <p className="mt-1 text-[13px] leading-[18px] text-[#8a8a8a]">
            {currentScreen.note}
          </p>
        </div>

        {/* Speaking Glow Toggle */}
        <div className="flex items-center justify-between rounded-[12px] border border-[#222222] bg-black px-3 py-2.5">
          <div>
            <p className="text-[13px] font-semibold text-white">
              Speaking glow
            </p>
            <p className="text-[12px] text-[#8a8a8a]">
              Shows along bottom edge while listening
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={glowEnabled}
            aria-label="Toggle speaking glow"
            onClick={() => setGlowEnabled((v) => !v)}
            className={`relative h-[28px] w-[48px] shrink-0 cursor-pointer rounded-full border-0 transition-colors ${
              glowEnabled ? "bg-[#0759f5]" : "bg-[#3a3a3a]"
            }`}
          >
            <span
              className={`block h-[22px] w-[22px] rounded-full bg-white transition-transform ${
                glowEnabled ? "translate-x-[23px]" : "translate-x-[3px]"
              }`}
            />
          </button>
        </div>

        {/* Grouped screen buttons */}
        <div className="flex flex-col gap-4">
          {categories.map((cat) => (
            <div key={cat} className="flex flex-col gap-2">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[#8a8a8a]">
                {cat}
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {ALL_SCREENS.filter((s) => s.category === cat).map((screen) => {
                  const isActive = screen.id === activeScreenId;
                  return (
                    <button
                      key={screen.id}
                      type="button"
                      onClick={() => applyScreen(screen.id)}
                      className={`flex min-h-[38px] cursor-pointer items-center rounded-[10px] border px-3 py-1.5 text-left text-[13px] font-medium transition-colors ${
                        isActive
                          ? "border-[#0759f5] bg-[#0759f5]/15 text-white"
                          : "border-[#222222] bg-[#181818] text-[#cfcfcf] hover:border-[#3a3a3a] hover:text-white"
                      }`}
                    >
                      {screen.title}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
      )}
    </main>
  );
}
