"use client";

import React, { useEffect, useRef, useState } from "react";
import { MessageSquare, RotateCcw } from "lucide-react";
import { ParticleWave } from "@/components/ParticleWave";
import { queryAskRonan, type AskRonanResponse } from "@/lib/askRonan";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  response?: AskRonanResponse;
}

function EsoptronOrb() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = 40;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    let last = 0;
    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (now - last < 33) return;
      last = now;
      const t = reduced ? 0.5 : now * 0.0014;
      const cx = size / 2;
      const cy = size / 2;
      const r = 17;

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      const bg = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, r);
      bg.addColorStop(0, "#0E7490");
      bg.addColorStop(0.65, "#083344");
      bg.addColorStop(1, "#041628");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      // Luminous internal swirling filaments
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        const phase = t + k * 1.15;
        for (let a = 0; a <= 40; a++) {
          const u = (a / 40) * Math.PI * 2;
          const rad = 6 + Math.sin(u * 2 + phase) * 5.5 + Math.cos(u * 3 - phase * 0.7) * 2.5;
          const px = cx + Math.cos(u + phase * 0.4) * rad;
          const py = cy + Math.sin(u + phase * 0.4) * rad;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = k % 2 === 0 ? "rgba(94, 234, 212, 0.78)" : "rgba(56, 189, 248, 0.65)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="mt-0.5 h-10 w-10 shrink-0 rounded-full shadow-sm" />;
}

function makeInitialTurn(lang: "fr" | "en"): ChatTurn {
  const initial = queryAskRonan(lang === "fr" ? "Présente Aether Quant AI" : "Summarize Aether Quant AI", lang);
  return {
    id: "init",
    role: "assistant",
    text:
      lang === "fr"
        ? "Bonjour, je suis Esoptron, l'assistant numérique de Ronan."
        : "Hello, I am Esoptron, Ronan's digital assistant.",
    response: {
      ...initial,
      followUps:
        lang === "fr"
          ? ["Projets principaux", "Parcours & formation", "Compétences"]
          : ["Main projects", "Background & education", "Technical skills"],
      citations: [],
    },
  };
}

export default function AskRonanPanel({
  lang,
  theme = "light",
}: {
  lang: "fr" | "en";
  theme?: "light" | "dark";
}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatTurn[]>(() => [makeInitialTurn(lang)]);
  const [lastEntryId, setLastEntryId] = useState<string | undefined>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);
  const [typingTurnId, setTypingTurnId] = useState<string | null>(null);
  const [typedLen, setTypedLen] = useState(0);
  const [activeChip, setActiveChip] = useState<string>("Projets principaux");
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const turnSeqRef = useRef(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typedLen, isProcessing]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const submit = (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q || isProcessing) return;

    turnSeqRef.current += 1;
    const userTurn: ChatTurn = { id: `u-${turnSeqRef.current}`, role: "user", text: q };
    setQuestion("");
    setMessages((prev) => [...prev, userTurn]);
    setIsProcessing(true);

    const reducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const res = queryAskRonan(q, lang, { lastEntryId });
      turnSeqRef.current += 1;
      const assistantId = `a-${turnSeqRef.current}`;
      if (res.matchedEntryId) setLastEntryId(res.matchedEntryId);

      setIsProcessing(false);
      // Concise Reference C lead for main-projects query with full expandable breakdown (no "..." truncation)
      const isMainProjects = res.matchedEntryId === "main_projects" || /projets?\s+principaux|main\s+projects/i.test(q);
      const conciseText = isMainProjects
        ? lang === "fr"
          ? "Aether Quant AI, Vision multimodale et Le Dôme."
          : "Aether Quant AI, Multimodal Vision, and Le Dôme."
        : res.answer;
      const expandedText = isMainProjects ? res.answer : undefined;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          text: conciseText,
          response: expandedText
            ? {
                ...res,
                answer: expandedText,
                citations: [
                  { title: "Aether", href: "#aether" },
                  { title: lang === "fr" ? "Vision multimodale" : "Multimodal Vision", href: "#vision" },
                  { title: "Le Dôme", href: "#case-dome" },
                ],
              }
            : res,
        },
      ]);

      if (reducedMotion) {
        setTypingTurnId(null);
      } else {
        setTypingTurnId(assistantId);
        setTypedLen(32);
        const step = () => {
          setTypedLen((prevLen) => {
            const next = prevLen + 32;
            if (next >= conciseText.length) {
              setTypingTurnId(null);
              return conciseText.length;
            }
            timerRef.current = window.setTimeout(step, 16);
            return next;
          });
        };
        timerRef.current = window.setTimeout(step, 16);
      }
    }, reducedMotion ? 0 : 100);
  };

  const reset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsProcessing(false);
    setTypingTurnId(null);
    setLastEntryId(undefined);
    setExpandedTurns({});
    setMessages([makeInitialTurn(lang)]);
  };

  const quickChips =
    lang === "fr"
      ? [
          { label: "Projets principaux", query: "Quels sont ses projets principaux ?" },
          { label: "Parcours & formation", query: "Quel est son parcours à l'ECE Paris ?" },
          { label: "Compétences", query: "Quelles sont ses compétences techniques ?" },
          { label: "Stage avril 2027", query: "Quelle est sa disponibilité de stage en 2027 ?" },
        ]
      : [
          { label: "Main projects", query: "What are his main projects?" },
          { label: "Background", query: "What is his background at ECE Paris?" },
          { label: "Skills", query: "What are his technical skills?" },
          { label: "April 2027", query: "When is his internship availability in 2027?" },
        ];

  return (
    <section className="hairline-t pt-5 pb-2">
      <div className="space-y-3">
        {/* Reference C Header with ParticleWave on the right */}
        <div className="relative flex flex-wrap items-end justify-between gap-4 overflow-hidden pb-2">
          <ParticleWave
            theme={theme}
            className="absolute inset-y-0 right-0 h-full w-full lg:w-2/3"
            strands={16}
            centerY={0.5}
            amplitude={0.36}
            fadeStart={0.08}
            intensity={1.0}
          />

          <div className="relative space-y-1.5">
            <h2 className="font-editorial text-[2.75rem] leading-none font-bold tracking-tight text-[var(--text)] sm:text-[3.5rem]">
              Esoptron
            </h2>
            <p className="text-[17px] text-[var(--text-secondary)]">
              {lang === "fr" ? (
                <>
                  Assistant personnel de <strong className="font-semibold">Ronan Tayou</strong>
                </>
              ) : (
                <>
                  Personal assistant of <strong className="font-semibold">Ronan Tayou</strong>
                </>
              )}
            </p>
            <div className="h-[3px] w-12 rounded-full bg-[var(--accent-cyan)]" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={reset}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === "fr" ? "Réinitialiser" : "Reset"}</span>
          </button>
        </div>

        {/* Reference C Chat Frame */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-soft)] sm:p-6">
          <div
            ref={scrollRef}
            className="max-h-[300px] space-y-3.5 overflow-y-auto pr-1"
            aria-live="polite"
          >
            {messages.map((turn) => {
              const isTyping = typingTurnId === turn.id;
              const rawText = isTyping ? turn.text.slice(0, typedLen) : turn.text;
              const expanded = expandedTurns[turn.id];
              const hasFullDetail = Boolean(turn.response && turn.response.answer && turn.response.answer !== turn.text);
              const displayed = expanded && turn.response?.answer ? turn.response.answer : rawText;

              if (turn.role === "user") {
                return (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-[var(--bubble-user)] px-5 py-2.5 text-[15px] font-medium text-white shadow-sm">
                      {displayed}
                    </div>
                  </div>
                );
              }

              return (
                <div key={turn.id} className="flex items-start gap-3.5">
                  <EsoptronOrb />
                  <div className="max-w-[85%] space-y-1.5">
                    <div className="rounded-2xl rounded-tl-sm bg-[var(--bubble-esoptron)] px-5 py-3 text-[15px] leading-relaxed text-[var(--text)]">
                      {displayed}
                      {hasFullDetail && !expanded && !isTyping && (
                        <button
                          type="button"
                          onClick={() => setExpandedTurns((prev) => ({ ...prev, [turn.id]: true }))}
                          className="ml-2 font-semibold text-[var(--accent-teal-fg)] hover:underline"
                        >
                          {lang === "fr" ? "Approfondir" : "Read more"}
                        </button>
                      )}
                    </div>
                    {turn.response && turn.response.citations.length > 0 && (
                      <p className="px-1 text-xs text-[var(--text-muted)]">
                        {lang === "fr" ? "Sources : " : "Sources: "}
                        {turn.response.citations.map((c, idx) => (
                          <React.Fragment key={c.href + c.title}>
                            {idx > 0 && <span className="mx-1.5 opacity-60">·</span>}
                            <a
                              href={c.href}
                              className="font-medium text-[var(--accent-teal-fg)] hover:underline"
                            >
                              {c.title}
                            </a>
                          </React.Fragment>
                        ))}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {isProcessing && (
              <div className="flex items-center gap-3.5">
                <EsoptronOrb />
                <span className="rounded-2xl bg-[var(--bubble-esoptron)] px-4 py-2 text-xs text-[var(--text-muted)]">
                  {lang === "fr" ? "Analyse des sources vérifiées…" : "Searching verified sources…"}
                </span>
              </div>
            )}
          </div>

          <div className="hairline-t mt-4 pt-4">
            {/* Prompt chips */}
            <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
              {quickChips.map((chip) => {
                const active = activeChip === chip.label;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      setActiveChip(chip.label);
                      submit(chip.query);
                    }}
                    className={`h-9 rounded-full border px-4 text-[13.5px] font-medium transition-colors ${
                      active
                        ? "border-[var(--accent-teal)] bg-[var(--accent-teal)] text-white"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Input + Envoyer button */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit(question);
              }}
              className="flex items-center gap-3"
            >
              <div className="relative flex-1">
                <MessageSquare className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={lang === "fr" ? "Interroger Esoptron..." : "Ask Esoptron..."}
                  aria-label={lang === "fr" ? "Interroger Esoptron" : "Ask Esoptron"}
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pr-4 pl-11 text-[15px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-indigo)] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="h-11 rounded-xl bg-[var(--accent-indigo)] px-6 text-[15px] font-semibold text-white shadow-sm transition-colors hover:bg-[var(--accent-indigo-hover)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {lang === "fr" ? "Envoyer" : "Send"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
