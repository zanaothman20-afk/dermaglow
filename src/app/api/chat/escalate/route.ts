import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalizeIraqiPhone } from "@/lib/format";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const messageSchema = z.object({
  role: z.enum(["user", "bot"]),
  text: z.string().trim().min(1).max(2000),
  at: z.string().optional(),
});

const bodySchema = z.object({
  phone: z.string().trim().min(7).max(30),
  customerName: z.string().trim().max(100).optional(),
  productSlug: z.string().trim().optional(),
  productName: z.string().trim().max(200).optional(),
  locale: z.enum(["ckb", "ar", "en"]).default("ckb"),
  messages: z.array(messageSchema).min(1).max(50),
});

export async function POST(req: Request) {
  if (!rateLimit(`chat-esc:${clientIp(req.headers)}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const { phone, customerName, productSlug, productName, locale, messages } = parsed.data;
  const normalizedPhone = normalizeIraqiPhone(phone);
  if (!normalizedPhone) {
    const error =
      locale === "ar"
        ? "يرجى إدخال رقم هاتف عراقي صحيح (مثال: 07701234567)"
        : locale === "en"
          ? "Please enter a valid Iraqi mobile number (e.g. 07701234567)"
          : "تکایە ژمارە مۆبایلێکی عێراقی دروست بنووسە (نموونە: 07701234567)";
    return NextResponse.json({ error }, { status: 400 });
  }

  let resolvedProductId: string | null = null;
  let resolvedProductName: string | null = productName || null;
  let resolvedProductSlug: string | null = productSlug || null;

  if (productSlug) {
    const product = await db.product.findUnique({
      where: { slug: productSlug },
      select: { id: true, name: true, slug: true },
    });
    if (product) {
      resolvedProductId = product.id;
      resolvedProductName = resolvedProductName || product.name;
      resolvedProductSlug = product.slug;
    }
  }

  const inquiry = await db.chatInquiry.create({
    data: {
      phone: normalizedPhone,
      customerName: customerName?.trim() || null,
      productId: resolvedProductId,
      productName: resolvedProductName,
      productSlug: resolvedProductSlug,
      locale,
      messages: messages.map((m) => ({
        role: m.role,
        text: m.text,
        at: m.at || new Date().toISOString(),
      })),
    },
  });

  return NextResponse.json({ ok: true, id: inquiry.id });
}
