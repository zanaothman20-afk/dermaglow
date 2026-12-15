"use client";
import { useEffect, useRef, useState } from "react";
import { Bot, CheckCircle2, Headset, MessageCircle, Phone, Send, X } from "lucide-react";
import { toast } from "sonner";
import { isRtl, type Locale } from "@/lib/i18n";
import { useChatStore } from "./chat-store";

type ChatMessage = {
  id: string;
  role: "user" | "bot";
  text: string;
  at: string;
};

const COPY = {
  ckb: {
    title: "یاریدەدەری DermaGlow",
    subtitle: "وەڵامی خێرا ٢٤/٧",
    welcome: (productName?: string) =>
      productName
        ? `سڵاو! 👋 هەر پرسیارێکت هەیە سەبارەت بە «${productName}» دەتوانیت لێرە بینووسیت یان لە پرسیارە خێراکان هەڵبژێریت.`
        : "سڵاو! 👋 بەخێربێیت بۆ DermaGlow. هەر پرسیارێکت هەیە دەربارەی ڤیتامینەکان، نرخ، گەیاندن یان بەکارهێنان لێرە بینووسە.",
    placeholder: "پرسیارەکەت لێرە بنووسە...",
    quick: ["نرخ چەندە؟", "چۆن بەکاری بهێنم؟", "لە کۆگا ماوە؟", "گەیاندن چەندە؟", "ئەسڵییە؟", "قسەکردن لەگەڵ ئەدمین"],
    adminBoxTitle: "ناردنی چات بۆ ئەدمین",
    namePlaceholder: "ناوت (ئارەزوومەندانە)",
    phonePlaceholder: "ژمارە مۆبایل (نموونە: 07701234567)",
    sendToAdmin: "ناردن بۆ ئەدمین",
    sending: "دەنێردرێت...",
    sentMsg: "سوپاس! ✅ چاتەکەت و ژمارە مۆبایلەکەت گەیشتە ئەدمین، لە نزیکترین کاتدا پەیوەندیت پێوە دەکەینەوە.",
    talkAdminBtn: "ناردن بۆ ئەدمین",
    errorGeneric: "هەڵەیەک ڕوویدا، تکایە دووبارە هەوڵبدەرەوە.",
    fabLabel: "یاریدەدەر",
  },
  ar: {
    title: "مساعد DermaGlow",
    subtitle: "رد تلقائي ٢٤/٧",
    welcome: (productName?: string) =>
      productName
        ? `مرحباً! 👋 لديك سؤال بخصوص «${productName}»؟ اكتبه هنا أو اختر من الأسئلة السريعة.`
        : "مرحباً! 👋 أهلاً بك في DermaGlow. اسألني عن المنتجات، الأسعار، التوصيل أو طريقة الاستخدام.",
    placeholder: "اكتب سؤالك هنا...",
    quick: ["كم السعر؟", "طريقة الاستخدام؟", "هل متوفر؟", "كم التوصيل؟", "هل أصلي؟", "التواصل مع الأدمن"],
    adminBoxTitle: "إرسال المحادثة للأدمن",
    namePlaceholder: "الاسم (اختياري)",
    phonePlaceholder: "رقم الهاتف (مثال: 07701234567)",
    sendToAdmin: "إرسال للأدمن",
    sending: "جارٍ الإرسال...",
    sentMsg: "شكراً لك! ✅ تم إرسال محادثتك ورقم هاتفك للأدمن، سنتواصل معك في أقرب وقت.",
    talkAdminBtn: "إرسال للأدمن",
    errorGeneric: "حدث خطأ، يرجى المحاولة مرة أخرى.",
    fabLabel: "المساعد",
  },
  en: {
    title: "DermaGlow Assistant",
    subtitle: "Instant 24/7 replies",
    welcome: (productName?: string) =>
      productName
        ? `Hi! 👋 Have a question about "${productName}"? Ask below or pick a quick topic.`
        : "Hi! 👋 Welcome to DermaGlow. Ask me about supplements, prices, delivery, or dosage.",
    placeholder: "Type your question here...",
    quick: ["Price?", "How to use?", "In stock?", "Delivery fees?", "Is it authentic?", "Talk to admin"],
    adminBoxTitle: "Forward chat to Admin",
    namePlaceholder: "Your name (optional)",
    phonePlaceholder: "Mobile number (e.g. 07701234567)",
    sendToAdmin: "Send to Admin",
    sending: "Sending...",
    sentMsg: "Thank you! ✅ Your chat and phone number have been sent to our admin. We'll contact you shortly.",
    talkAdminBtn: "Talk to Admin",
    errorGeneric: "Something went wrong, please try again.",
    fabLabel: "Chat",
  },
} as const;

export function ChatbotWidget({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const rtl = isRtl(locale);
  const { open, setOpen, product } = useChatStore();

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: "welcome", role: "bot", text: c.welcome(), at: new Date().toISOString() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsAdmin, setNeedsAdmin] = useState(false);
  const [escalated, setEscalated] = useState(false);
  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [submittingAdmin, setSubmittingAdmin] = useState(false);
  const [adminError, setAdminError] = useState("");

  const listRef = useRef<HTMLDivElement>(null);

  // Update welcome message when product context changes and chat hasn't started yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{ id: "welcome", role: "bot", text: c.welcome(product?.name), at: new Date().toISOString() }];
      }
      return prev;
    });
  }, [product?.name, locale, c]);

  useEffect(() => {
    if (open) {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, needsAdmin, escalated, open]);

  async function sendMessage(textRaw: string) {
    const text = textRaw.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setAdminError("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          productSlug: product?.slug,
          locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || c.errorGeneric);

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        role: "bot",
        text: data.reply,
        at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      if (data.needsAdmin) {
        setNeedsAdmin(true);
        setEscalated(false);
      }
    } catch {
      toast.error(c.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  async function submitToAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim() || submittingAdmin) return;
    setSubmittingAdmin(true);
    setAdminError("");

    try {
      const res = await fetch("/api/chat/escalate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim(),
          customerName: customerName.trim() || undefined,
          productSlug: product?.slug,
          productName: product?.name,
          locale,
          messages: messages.map((m) => ({ role: m.role, text: m.text, at: m.at })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminError(data.error || c.errorGeneric);
        return;
      }

      setEscalated(true);
      setNeedsAdmin(false);
      setPhone("");
      setMessages((prev) => [
        ...prev,
        { id: `esc-${Date.now()}`, role: "bot", text: c.sentMsg, at: new Date().toISOString() },
      ]);
      toast.success(c.sentMsg);
    } catch {
      setAdminError(c.errorGeneric);
    } finally {
      setSubmittingAdmin(false);
    }
  }

  return (
    <div className={`fixed bottom-5 z-50 ${rtl ? "left-5" : "right-5"}`}>
      {open && (
        <div
          className="mb-3 flex h-[520px] max-h-[80vh] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border-2 border-leather-300 bg-white shadow-2xl"
          role="dialog"
          aria-label={c.title}
        >
          {/* Header */}
          <div className="leather-dark flex items-center justify-between px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="stitch flex size-9 items-center justify-center rounded-xl text-amber-400">
                <Bot className="size-5" />
              </span>
              <div>
                <p className="text-sm font-black leading-tight">{c.title}</p>
                <p className="flex items-center gap-1 text-[11px] text-emerald-300">
                  <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
                  {c.subtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-leather-200 transition hover:bg-white/10 hover:text-white"
              aria-label="Close chat"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Active product pill */}
          {product && (
            <div className="border-b border-leather-200 bg-leather-50 px-3.5 py-2 text-[11px] font-bold text-leather-700">
              <span className="truncate block">📦 {product.name}</span>
            </div>
          )}

          {/* Messages */}
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-leather-50/40 p-3.5 text-xs">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "leather-dark text-white"
                      : "border border-leather-200 bg-white text-leather-900"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-leather-200 bg-white px-3.5 py-2 text-leather-500">
                  ...
                </div>
              </div>
            )}

            {/* Quick question chips */}
            {!needsAdmin && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {c.quick.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    disabled={loading}
                    className="rounded-full border border-leather-300 bg-white px-2.5 py-1 text-[11px] font-bold text-leather-800 transition hover:border-leather-600 hover:bg-leather-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Phone escalation card when bot couldn't answer */}
            {needsAdmin && !escalated && (
              <form
                onSubmit={submitToAdmin}
                className="space-y-2.5 rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-3 shadow-sm"
              >
                <div className="flex items-center gap-1.5 font-black text-leather-900">
                  <Headset className="size-4 text-amber-600" />
                  <span>{c.adminBoxTitle}</span>
                </div>
                {adminError && <p className="rounded-lg bg-red-100 px-2.5 py-1.5 text-[11px] font-bold text-red-700">{adminError}</p>}
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={c.namePlaceholder}
                  className="input bg-white py-2 text-xs"
                />
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-leather-500" />
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={c.phonePlaceholder}
                    className="input bg-white py-2 pl-8 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAdmin}
                  className="btn-dark w-full py-2 text-xs"
                >
                  <CheckCircle2 className="size-3.5 text-amber-300" />
                  {submittingAdmin ? c.sending : c.sendToAdmin}
                </button>
              </form>
            )}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-leather-200 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={c.placeholder}
              disabled={loading}
              className="input flex-1 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-dark shrink-0 px-3 py-2"
              aria-label="Send"
            >
              <Send className="size-4 text-amber-300" />
            </button>
          </form>
        </div>
      )}

      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="leather-dark stitch flex items-center gap-2 rounded-full px-4 py-3 text-sm font-black text-white shadow-xl transition hover:scale-105"
        aria-label={c.title}
      >
        {open ? <X className="size-5 text-amber-300" /> : <MessageCircle className="size-5 text-amber-300" />}
        <span>{c.fabLabel}</span>
      </button>
    </div>
  );
}
