"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, RotateCcw, Send, Sparkles, User } from "lucide-react";
import { queryAskRonan, type AskRonanResponse } from "@/lib/askRonan";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  response?: AskRonanResponse;
}

function makeInitialTurn(lang: "fr" | "en"): ChatTurn {
  const initial = queryAskRonan(lang === "fr" ? "Présente Aether Quant AI" : "Summarize Aether Quant AI", lang);
  return {
    id: "init",
    role: "assistant",
    text:
      lang === "fr"
        ? "Bonjour, je suis Esoptron, l'assistant numérique de Ronan. Je peux vous présenter ses projets, ses compétences, son parcours et les technologies qu'il utilise."
        : "Hello, I am Esoptron, Ronan's digital assistant. I can introduce his projects, skills, academic background, and the technologies he uses.",
    response: {
      ...initial,
      followUps:
        lang === "fr"
          ? [
              "Quelle est sa disponibilité de stage en 2027 ?",
              "Quels sont les résultats vérifiés d'Aether Quant AI ?",
              "Comment fonctionne la fusion CLIP / SigLIP2 ?",
              "Quelles contributions sur Le Dôme ?",
            ]
          : [
              "When is his internship availability in 2027?",
              "What are Aether Quant AI's verified results?",
              "How does CLIP / SigLIP2 multimodal fusion work?",
              "What were his contributions to Le Dôme?",
            ],
      citations: [],
    },
  };
}

export default function AskRonanPanel({ lang }: { lang: "fr" | "en" }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatTurn[]>(() => [makeInitialTurn(lang)]);
  const [lastEntryId, setLastEntryId] = useState<string | undefined>(undefined);
  const [isProcessing, setIsProcessing] = useState(false);
  const [typingTurnId, setTypingTurnId] = useState<string | null>(null);
  const [typedLen, setTypedLen] = useState(0);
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
      setMessages((prev) => [...prev, { id: assistantId, role: "assistant", text: res.answer, response: res }]);

      if (reducedMotion) {
        setTypingTurnId(null);
      } else {
        setTypingTurnId(assistantId);
        setTypedLen(12);
        const step = () => {
          setTypedLen((prevLen) => {
            const next = prevLen + 18;
            if (next >= res.answer.length) {
              setTypingTurnId(null);
              return res.answer.length;
            }
            timerRef.current = window.setTimeout(step, 16);
            return next;
          });
        };
        timerRef.current = window.setTimeout(step, 16);
      }
    }, 120);
  };

  const resetChat = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setIsProcessing(false);
    setTypingTurnId(null);
    setLastEntryId(undefined);
    setQuestion("");
    setMessages([makeInitialTurn(lang)]);
  };

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant")?.response;
  const suggestions = lastAssistant?.followUps ?? [];

  return (
    <section id="ask-ronan" className="hairline-t relative pt-20 sm:pt-28">
      <span id="esoptron" className="sr-only" aria-hidden="true" />
      <div className="reading-veil space-y-6 rounded-3xl px-5 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-hero)]">
              <Bot className="h-4 w-4" />
              <span>
                06 ·{" "}
                {lang === "fr"
                  ? "ESOPTRON — Assistant personnel de Ronan Tayou"
                  : "ESOPTRON — Ronan Tayou's personal assistant"}
              </span>
            </div>
            <h2 className="font-editorial text-4xl tracking-tight sm:text-5xl">ESOPTRON</h2>
          </div>

          <button
            type="button"
            onClick={resetChat}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-4 py-2 font-mono-tech text-xs text-[var(--muted)] transition hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {lang === "fr" ? "Réinitialiser" : "Reset"}
          </button>
        </div>

        <p className="max-w-2xl text-sm text-[var(--muted)]">
          {lang === "fr"
            ? "Déclinaison documentaire publique de l'assistant développé pour Aether Quant AI : recherche sémantique 100 % côté client (zéro clé API, non connecté au moteur IA privé d'Aether)."
            : "Public documentary edition of the assistant built for Aether Quant AI: 100% client-side semantic retrieval (zero API keys, not connected to Aether's private AI backend)."}
        </p>

      {/* Conversation Transcript */}
      <div
        ref={scrollRef}
        aria-live="polite"
        className="max-h-[420px] space-y-4 overflow-y-auto rounded-2xl border border-[var(--rule)] bg-[var(--surface-elev)] p-4 sm:p-6"
      >
        {messages.map((msg) => {
          const isTyping = msg.id === typingTurnId;
          const visibleText = isTyping ? msg.text.slice(0, typedLen) : msg.text;
          return (
            <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-hero)]/15 text-[var(--accent-hero)]">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] space-y-2.5 rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "border border-[var(--rule)] bg-[var(--bg)] text-[var(--ink)]"
                }`}
              >
                <p className="whitespace-pre-line">{visibleText}</p>
                {msg.role === "assistant" && !isTyping && msg.response && msg.response.citations.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--rule)] pt-2 text-xs">
                    <span className="font-mono-tech text-[11px] text-[var(--muted)]">
                      {lang === "fr" ? "Sources :" : "Sources:"}
                    </span>
                    {msg.response.citations.map((c) => (
                      <a
                        key={c.href + c.title}
                        href={c.href}
                        className="font-mono-tech text-[11px] font-medium text-[var(--accent-hero)] underline underline-offset-4"
                      >
                        {c.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {msg.role === "user" && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--muted)]">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}

        {isProcessing && (
          <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--muted)]">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-[var(--accent-hero)]" />
            <span>{lang === "fr" ? "Recherche dans les documents vérifiés..." : "Searching verified records..."}</span>
          </div>
        )}
      </div>

      {/* Suggested Follow-up Chips */}
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => submit(p)}
              className="rounded-full bg-[var(--surface-subtle)] px-4 py-1.5 font-mono-tech text-[11px] text-[var(--muted)] transition hover:text-[var(--ink)]"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
        className="flex gap-2"
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            lang === "fr"
              ? "Interroger Esoptron (ex: résultats Aether, stage 2027, Le Dôme)..."
              : "Ask Esoptron (e.g., Aether results, 2027 internship, Le Dôme)..."
          }
          aria-label={lang === "fr" ? "Question pour Esoptron" : "Question for Esoptron"}
          className="w-full rounded-full border border-[var(--rule)] bg-[var(--surface-elev)] px-5 py-3 text-sm outline-none focus:border-[var(--accent-hero)]"
        />
        <button
          type="submit"
          disabled={isProcessing || question.trim().length === 0}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:opacity-45"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">{lang === "fr" ? "Envoyer" : "Send"}</span>
        </button>
      </form>
      </div>
    </section>
  );
}
