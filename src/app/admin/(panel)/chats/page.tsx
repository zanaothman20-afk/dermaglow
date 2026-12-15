import Link from "next/link";
import { CheckCircle2, ExternalLink, MessageCircle, MessageSquare, Phone, RotateCcw } from "lucide-react";
import { db } from "@/lib/db";
import { displayPhone } from "@/lib/format";
import { toggleChatStatusAction } from "../../actions";

type StoredMsg = { role: "user" | "bot"; text: string; at?: string };

export default async function AdminChatsPage() {
  const chats = await db.chatInquiry.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
  });

  const openCount = chats.filter((c) => c.status === "OPEN").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-black text-leather-950">
            <MessageSquare className="size-5 text-leather-700" /> چاتە نێردراوەکان بۆ ئەدمین
          </h1>
          <p className="mt-1 text-xs text-leather-600">
            ئەو کڕیارانەی پرسیارەکەیان وەڵام نەدراوەتەوە و ژمارە مۆبایلەکەیان جێهێشتووە بۆ پەیوەندیکردن.
          </p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
          چاوەڕوانی وەڵام: {openCount}
        </span>
      </div>

      {chats.length === 0 ? (
        <div className="card p-10 text-center text-sm font-bold text-leather-500">
          هێشتا هیچ چاتێک نەنێردراوە بۆ ئەدمین.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {chats.map((chat) => {
            const msgs = Array.isArray(chat.messages) ? (chat.messages as unknown as StoredMsg[]) : [];
            const waDigits = chat.phone.replace(/\D/g, "");
            const isOpen = chat.status === "OPEN";

            return (
              <div
                key={chat.id}
                className={`card overflow-hidden ${isOpen ? "border-emerald-300" : "opacity-75"}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-leather-100 bg-leather-50 p-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                          isOpen ? "bg-amber-400 text-leather-950" : "bg-emerald-600 text-white"
                        }`}
                      >
                        {isOpen ? "چاوەڕوانی وەڵام" : "چارەسەرکرا ✓"}
                      </span>
                      <span className="text-xs font-black text-leather-900">
                        {chat.customerName || "کڕیار"}
                      </span>
                      <span className="text-[11px] text-leather-500" dir="ltr">
                        {new Date(chat.createdAt).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                      </span>
                    </div>

                    <p className="text-sm font-black text-leather-950" dir="ltr">
                      {displayPhone(chat.phone)}
                    </p>

                    {chat.productName && (
                      <p className="text-xs font-bold text-leather-700">
                        بەرهەم:{" "}
                        {chat.productSlug ? (
                          <Link
                            href={`/products/${chat.productSlug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-emerald-700 underline"
                          >
                            {chat.productName} <ExternalLink className="size-3" />
                          </Link>
                        ) : (
                          chat.productName
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://wa.me/${waDigits}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="size-3.5" /> واتسئەپ
                    </a>
                    <a
                      href={`tel:${chat.phone}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-leather-300 bg-white px-3 py-1.5 text-xs font-bold text-leather-900 hover:bg-leather-100"
                    >
                      <Phone className="size-3.5" /> پەیوەندی
                    </a>
                    <form
                      action={async () => {
                        "use server";
                        await toggleChatStatusAction(chat.id, isOpen ? "RESOLVED" : "OPEN");
                      }}
                    >
                      <button
                        type="submit"
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                          isOpen
                            ? "leather-dark text-amber-300 hover:opacity-90"
                            : "border border-leather-300 bg-white text-leather-700 hover:bg-leather-100"
                        }`}
                      >
                        {isOpen ? (
                          <>
                            <CheckCircle2 className="size-3.5" /> چارەسەرکرا
                          </>
                        ) : (
                          <>
                            <RotateCcw className="size-3.5" /> کردنەوە
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>

                <div className="max-h-72 space-y-2 overflow-y-auto bg-white p-4 text-xs">
                  {msgs.map((m, idx) => (
                    <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 leading-relaxed ${
                          m.role === "user"
                            ? "bg-emerald-50 font-bold text-leather-950 border border-emerald-200"
                            : "bg-leather-50 text-leather-700 border border-leather-200"
                        }`}
                      >
                        <span className="mb-0.5 block text-[10px] font-black text-leather-500">
                          {m.role === "user" ? "کڕیار" : "چات بۆت"}
                        </span>
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
