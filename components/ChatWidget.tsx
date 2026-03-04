"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type ChatRole = "user" | "assistant";

interface Message {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
}

const GREETING_TEXT = `Merhaba! 👋 Ben EmlakAI Asistanı. Size gayrimenkul konusunda yardımcı olabilirim.

Sorabilecekleriniz:
- En uygun kampanyaları bul
- Kredi hesaplama
- Yatırım tavsiyeleri
- Mahalle bilgileri
- Fiyat analizi`;

const QUICK_ACTIONS = [
  "Bütçeme uygun kampanya 🏠",
  "Kredi hesapla 💰",
  "Yatırım için en iyi şehir 📈",
  "Mortgage mı kira mı? 🤔"
];

const SESSION_KEY = "emlakai_chat_messages";

function createMessage(role: ChatRole, content: string): Message {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    role,
    content,
    timestamp: new Date().toISOString()
  };
}

function getGreetingMessage(): Message {
  return createMessage("assistant", GREETING_TEXT);
}

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function getContextFromPath(pathname: string): string {
  if (pathname === "/") return "Kullanıcı ana sayfada";
  if (pathname.startsWith("/search")) return "Kullanıcı kampanya arama sonuçlarında";
  if (pathname.startsWith("/karsilastir")) return "Kullanıcı banka kredi karşılaştırma sayfasında";
  if (pathname.startsWith("/yatirim")) return "Kullanıcı yatırım analizi sayfasında";
  if (pathname.startsWith("/favorites")) return "Kullanıcı favoriler sayfasında";
  return `Kullanıcı ${pathname} sayfasında`;
}

export default function ChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([getGreetingMessage()]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showBounce, setShowBounce] = useState(true);
  const [unread, setUnread] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const context = useMemo(() => getContextFromPath(pathname), [pathname]);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowBounce(false), 3000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Message[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setMessages(parsed.slice(-10));
      }
    } catch {
      setMessages([getGreetingMessage()]);
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-10)));
    } catch {
      // ignore storage failures
    }
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen) setUnread(false);
  }, [isOpen]);

  async function sendMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed || loading) return;

    const userMessage = createMessage("user", trimmed);
    const nextMessages = [...messages, userMessage].slice(-10);
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextMessages.map((message) => ({
            role: message.role,
            content: message.content
          })),
          context
        })
      });

      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error("API error");
      }

      const data = (await response.json()) as { message?: string };
      const assistantContent =
        data.message?.trim() ||
        "Üzgünüm, şu an yanıt veremiyorum. Lütfen tekrar deneyin.";
      const assistantMessage = createMessage("assistant", assistantContent);

      setMessages((prev) => [...prev, assistantMessage].slice(-10));
      if (!isOpen) setUnread(true);
    } catch {
      const fallback = createMessage(
        "assistant",
        "Üzgünüm, şu an yanıt veremiyorum. Lütfen tekrar deneyin."
      );
      setMessages((prev) => [...prev, fallback].slice(-10));
      if (!isOpen) setUnread(true);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <>
      <div className="fixed bottom-6 right-4 z-50 md:right-6">
        <div
          className={`mb-3 origin-bottom-right transform transition-all duration-200 ${
            isOpen
              ? "pointer-events-auto scale-100 opacity-100"
              : "pointer-events-none scale-95 opacity-0"
          }`}
        >
          <div className="glass-card flex h-96 w-80 max-w-[calc(100vw-2rem)] flex-col rounded-2xl shadow-xl md:w-96">
            <div className="flex items-center justify-between border-b border-clay/20 px-4 py-3">
              <p className="font-semibold text-dark">EmlakAI Asistan 🤖</p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-md px-2 py-1 text-dark/70 transition hover:bg-clay/10 hover:text-dark"
                aria-label="Sohbeti kapat"
              >
                X
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  style={{ animation: "fadeIn 200ms ease-out" }}
                  className={message.role === "user" ? "ml-auto max-w-[85%]" : "mr-auto max-w-[85%]"}
                >
                  <div
                    className={
                      message.role === "user"
                        ? "rounded-2xl rounded-br-sm bg-clay px-3 py-2 text-sm text-white"
                        : "rounded-2xl rounded-bl-sm bg-white/80 px-3 py-2 text-sm text-dark"
                    }
                  >
                    {message.content}
                  </div>
                  <p className="mt-1 px-1 text-xs text-dark/50">{formatTime(message.timestamp)}</p>

                  {index === 0 && message.content === GREETING_TEXT && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {QUICK_ACTIONS.map((action) => (
                        <button
                          key={action}
                          type="button"
                          onClick={() => void sendMessage(action)}
                          disabled={loading}
                          className="rounded-full border border-clay/30 bg-white/70 px-3 py-1 text-xs text-dark transition hover:bg-clay/10 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="mr-auto max-w-[85%]">
                  <div className="rounded-2xl rounded-bl-sm bg-white/80 px-3 py-2 text-dark">
                    <span className="inline-flex gap-1">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-dark/60" />
                      <span
                        className="h-1.5 w-1.5 animate-pulse rounded-full bg-dark/60"
                        style={{ animationDelay: "150ms" }}
                      />
                      <span
                        className="h-1.5 w-1.5 animate-pulse rounded-full bg-dark/60"
                        style={{ animationDelay: "300ms" }}
                      />
                    </span>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            <form onSubmit={handleSubmit} className="border-t border-clay/20 p-3">
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Mesajınızı yazın..."
                  className="w-full rounded-xl border border-clay/30 bg-white/90 px-3 py-2 text-sm text-dark outline-none transition focus:ring-2 focus:ring-clay/50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="rounded-xl bg-clay px-3 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Gönder
                </button>
              </div>
            </form>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`relative flex h-14 w-14 items-center justify-center rounded-full bg-clay text-2xl text-white shadow-xl transition hover:scale-105 ${
            showBounce ? "animate-bounce" : ""
          }`}
          aria-label="EmlakAI sohbet asistanı"
        >
          💬
          {!isOpen && unread && <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-red-500" />}
        </button>
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
