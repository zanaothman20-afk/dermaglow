import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { discountPct } from "@/lib/format";
import { formatMoney, pickLang, type Locale } from "@/lib/i18n";

const bodySchema = z.object({
  message: z.string().trim().min(1).max(1000),
  productSlug: z.string().trim().optional(),
  locale: z.enum(["ckb", "ar", "en"]).default("ckb"),
});

function hasAny(text: string, words: string[]) {
  return words.some((w) => text.includes(w));
}

function fallbackReply(locale: Locale) {
  if (locale === "ar") {
    return "عذراً، لم أتمكن من إيجاد إجابة دقيقة لسؤالك. سأرسل هذه المحادثة للأدمن ليرد عليك ويتواصل معك — يرجى ترك رقم هاتفك أدناه:";
  }
  if (locale === "en") {
    return "Sorry, I couldn't find an exact answer to your question. I will send your chat to our admin so they can reply and contact you — please leave your phone number below:";
  }
  return "ببوورە، نەمتوانی وەڵامی تەواوی ئەم پرسیارەت بدەمەوە. چاتەکەت دەنێرم بۆ ئەدمین بۆ ئەوەی وەڵامت بداتەوە و پەیوەندیت پێوە بکات — تکایە ژمارە مۆبایلەکەت لە خوارەوە جێبهێڵە:";
}

function humanHandoffReply(locale: Locale) {
  if (locale === "ar") {
    return "بكل سرور! سأحول محادثتك مباشرة إلى الأدمن للتواصل معك ومساعدتك — يرجى ترك رقم هاتفك أدناه:";
  }
  if (locale === "en") {
    return "Of course! I will forward your chat directly to our admin so they can contact you — please leave your phone number below:";
  }
  return "بە خۆشحاڵییەوە! چاتەکەت ڕاستەوخۆ دەنێرم بۆ ئەدمین بۆ ئەوەی پەیوەندیت پێوە بکات و یارمەتیت بدات — تکایە ژمارە مۆبایلەکەت لە خوارەوە جێبهێڵە:";
}

export async function POST(req: Request) {
  if (!rateLimit(`chat:${clientIp(req.headers)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many messages" }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { message, productSlug, locale } = parsed.data;
  const q = message.toLowerCase().trim();

  // Direct request to talk to an admin / human
  if (
    hasAny(q, [
      "ئەدمین",
      "ادمن",
      "أدمن",
      "کارمەند",
      "موظف",
      "پەیوەندی",
      "تەلەفۆن",
      "تواصل",
      "خدمة العملاء",
      "admin",
      "human",
      "agent",
      "support",
      "speak to",
      "talk to",
      "ناردن بۆ ئەدمین",
    ])
  ) {
    return NextResponse.json({ answered: false, needsAdmin: true, reply: humanHandoffReply(locale) });
  }

  // Load current product if on a product page
  const product = productSlug
    ? await db.product.findFirst({
        where: { slug: productSlug, isActive: true },
        include: {
          category: true,
          variants: { orderBy: [{ colorName: "asc" }, { size: "asc" }] },
        },
      })
    : null;

  // 1. Greeting
  if (
    q.length <= 30 &&
    hasAny(q, ["سڵاو", "سلاو", "سلام", "مرحبا", "أهلا", "اهلا", "هەڵۆ", "چۆنی", "چۆنن", "hi", "hello", "hey", "salam", "slaw"])
  ) {
    const pName = product ? pickLang(locale, product.name, product.nameAr, product.nameEn) : null;
    const reply =
      locale === "ar"
        ? pName
          ? `أهلاً بك في DermaGlow! كيف يمكنني مساعدتك بخصوص «${pName}»؟ يمكنك السؤال عن السعر، طريقة الاستخدام، التوفر، أو التوصيل.`
          : "أهلاً بك في DermaGlow! كيف يمكنني مساعدتك اليوم؟ يمكنك السؤال عن المنتجات، الأسعار، التوصيل أو طريقة الاستخدام."
        : locale === "en"
          ? pName
            ? `Welcome to DermaGlow! How can I help you with "${pName}"? You can ask about price, dosage/usage, stock, authenticity, or delivery.`
            : "Welcome to DermaGlow! How can I help you today? Ask about our supplements, prices, delivery fees, or usage."
          : pName
            ? `بەخێربێیت بۆ DermaGlow! چۆن دەتوانم یارمەتیت بدەم سەبارەت بە «${pName}»؟ دەتوانیت پرسیار بکەیت لە نرخ، چۆنیەتی بەکارهێنان، کۆگا یان گەیاندن.`
            : "بەخێربێیت بۆ DermaGlow! چۆن دەتوانم یارمەتیت بدەم؟ دەتوانیت پرسیار بکەیت لە بەرهەمەکان، نرخ، گەیاندن یان چۆنیەتی بەکارهێنان.";
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 2. Thanks
  if (q.length <= 35 && hasAny(q, ["سوپاس", "دەستخۆش", "دەست خۆش", "شكرا", "شكراً", "مشكور", "thanks", "thank you", "thx", "supas"])) {
    const reply =
      locale === "ar"
        ? "على الرحب والسعة! إذا كان لديك أي سؤال آخر أنا هنا دائماً لمساعدتك."
        : locale === "en"
          ? "You're very welcome! Let me know if you have any other questions."
          : "شایەنی نییە! ئەگەر هەر پرسیارێکی ترت هەبوو هەمیشە لێرەم بۆ یارمەتیدانت.";
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 3. Price & discounts
  if (hasAny(q, ["نرخ", "بە چەند", "بەچەند", "چەندە", "داشکاندن", "سعر", "بكم", "تخفيض", "خصم", "price", "cost", "how much", "discount", "sale"])) {
    if (product) {
      const pName = pickLang(locale, product.name, product.nameAr, product.nameEn);
      const pct = discountPct(product.price, product.compareAtPrice);
      const priceText = formatMoney(product.price, locale);
      const oldText = product.compareAtPrice ? formatMoney(product.compareAtPrice, locale) : null;
      const reply =
        locale === "ar"
          ? pct > 0 && oldText
            ? `سعر «${pName}» حالياً هو ${priceText} بدلاً من ${oldText} (خصم ${pct}%). الدفع نقداً عند الاستلام.`
            : `سعر «${pName}» هو ${priceText}. الدفع نقداً عند الاستلام.`
          : locale === "en"
            ? pct > 0 && oldText
              ? `The current price of "${pName}" is ${priceText} (was ${oldText}, ${pct}% off). Payment is Cash on Delivery.`
              : `The price of "${pName}" is ${priceText}. Payment is Cash on Delivery.`
            : pct > 0 && oldText
              ? `نرخی ئێستای «${pName}» بریتییە لە ${priceText} لەبری ${oldText} (داشکاندنی ${pct}%). پارەدان لە کاتی وەرگرتنی کاڵایە.`
              : `نرخی «${pName}» بریتییە لە ${priceText}. پارەدان لە کاتی وەرگرتنی کاڵایە.`;
      return NextResponse.json({ answered: true, needsAdmin: false, reply });
    }
    const reply =
      locale === "ar"
        ? "تظهر أسعار جميع المنتجات بوضوح على كل منتج، والدفع نقداً عند الاستلام. افتح أي منتج لمعرفة سعره أو اكتب اسمه هنا."
        : locale === "en"
          ? "All product prices are shown directly on each product card, and payment is Cash on Delivery. Open any product to check its exact price."
          : "نرخی هەموو بەرهەمەکان لەسەر هەر بەرهەمێک نووسراوە و پارەدان لە کاتی وەرگرتنە. دەتوانیت کلیک لە هەر بەرهەمێک بکەیت بۆ بینینی نرخ و داشکاندنەکەی.";
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 4. Usage / Dosage / How to take
  if (
    hasAny(q, [
      "چۆن بخورێت",
      "چۆن بەکار",
      "بەکارهێنان",
      "ژەم",
      "کەی بخورێت",
      "بەیانی",
      "شەو",
      "هەڵگرتن",
      "استخدام",
      "جرعة",
      "كيف",
      "وقت",
      "تخزين",
      "usage",
      "dosage",
      "dose",
      "how to take",
      "how to use",
      "when to take",
      "storage",
    ])
  ) {
    if (product) {
      const pName = pickLang(locale, product.name, product.nameAr, product.nameEn);
      const care = pickLang(locale, product.careTips, product.careTipsAr, product.careTipsEn);
      const dims = pickLang(locale, product.dimensions, product.dimensionsAr, product.dimensionsEn);
      const mat = pickLang(locale, product.materialLabel, product.materialLabelAr, product.materialLabelEn);
      const parts = [dims, care, mat].filter(Boolean);
      if (parts.length > 0) {
        const reply =
          locale === "ar"
            ? `طريقة استخدام «${pName}»:\n${dims ? `• الجرعة: ${dims}\n` : ""}${care ? `• الاستخدام والتخزين: ${care}\n` : ""}${mat ? `• الشكل: ${mat}` : ""}`.trim()
            : locale === "en"
              ? `Usage details for "${pName}":\n${dims ? `• Serving: ${dims}\n` : ""}${care ? `• Usage & Storage: ${care}\n` : ""}${mat ? `• Form: ${mat}` : ""}`.trim()
              : `ڕێنمایی بەکارهێنانی «${pName}»:\n${dims ? `• ژەم: ${dims}\n` : ""}${care ? `• بەکارهێنان و هەڵگرتن: ${care}\n` : ""}${mat ? `• شێوەی دەرمان: ${mat}` : ""}`.trim();
        return NextResponse.json({ answered: true, needsAdmin: false, reply });
      }
    }
    const reply =
      locale === "ar"
        ? "الفيتامينات الذائبة في الدهون (D3، Omega-3) تُؤخذ مع الوجبة الرئيسية، المغنيسيوم مساءً قبل النوم، والملتي فيتامين صباحاً مع الإفطار. يمكنك زيارة صفحة «دليل الجرعات والاستخدام» لمزيد من التفاصيل."
        : locale === "en"
          ? "Fat-soluble vitamins (D3, Omega-3) are best taken with a main meal, Magnesium in the evening, and Multivitamins in the morning with breakfast. Check our Dosage & Usage Guide for full details."
          : "ڤیتامینە تواوەکان لە چەوری (وەک D3 و Omega-3) لەگەڵ ژەمی سەرەکی، مەگنیسیۆم شەوان پێش خەوتن، و مەڵتیڤیتامین بەیانیان لەگەڵ نان دەخورێت. دەتوانیت پەڕەی «ڕێنمایی بەکارهێنان و ژەم» ببینی.";
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 5. Stock / Availability / Variants
  if (hasAny(q, ["ماوە", "کۆگا", "بەردەست", "قەبارە", "خەستی", "فۆرموولا", "متوفر", "مخزون", "حجم", "تركيز", "stock", "available", "size", "strength", "variant", "pack"])) {
    if (product) {
      const pName = pickLang(locale, product.name, product.nameAr, product.nameEn);
      const inStock = product.variants.filter((v) => v.stock > 0);
      if (inStock.length === 0) {
        const reply =
          locale === "ar"
            ? `عذراً، «${pName}» غير متوفر في المخزن حالياً. يمكنك ترك رقم هاتفك ليتواصل معك الأدمن فور توفره.`
            : locale === "en"
              ? `Sorry, "${pName}" is currently out of stock. You can leave your phone number so our admin notifies you when it's back.`
              : `ببوورە، «${pName}» لە ئێستادا لە کۆگا تەواو بووە. دەتوانیت ژمارەکەت جێبهێڵیت تا هەرکات گەیشت ئەدمین ئاگادارت بکاتەوە.`;
        return NextResponse.json({ answered: false, needsAdmin: true, reply });
      }
      const list = inStock.map((v) => `• ${v.colorName} — ${v.size} (${v.stock})`).join("\n");
      const reply =
        locale === "ar"
          ? `نعم، «${pName}» متوفر حالياً بالتراكيب والأحجام التالية:\n${list}`
          : locale === "en"
            ? `Yes, "${pName}" is in stock with these options:\n${list}`
            : `بەڵێ، «${pName}» لە کۆگا بەردەستە بەم جۆر و قەبارانە:\n${list}`;
      return NextResponse.json({ answered: true, needsAdmin: false, reply });
    }
  }

  // 6. Delivery / Shipping / Cities
  if (
    hasAny(q, [
      "گەیاندن",
      "دیلیڤەری",
      "شار",
      "هەولێر",
      "سلێمانی",
      "دهۆک",
      "کەرکوک",
      "بەغدا",
      "توصيل",
      "شحن",
      "محافظات",
      "أربيل",
      "اربيل",
      "السليمانية",
      "دهوك",
      "بغداد",
      "delivery",
      "shipping",
      "ship",
      "city",
      "cities",
      "erbil",
      "sulaymaniyah",
      "duhok",
      "baghdad",
    ])
  ) {
    const cities = await db.city.findMany({ where: { active: true }, orderBy: { sort: "asc" }, take: 12 });
    const cityList = cities
      .map((c) => `• ${pickLang(locale, c.name, c.nameAr, c.nameEn)}: ${formatMoney(c.deliveryFee, locale)}`)
      .join("\n");
    const reply =
      locale === "ar"
        ? `يتوفر لدينا توصيل سريع لجميع المحافظات مع الدفع عند الاستلام:\n${cityList}\nويمكنك فحص المنتج والتأكد من الختم وتاريخ الصلاحية قبل الدفع.`
        : locale === "en"
          ? `We offer fast Cash-on-Delivery shipping across Kurdistan & Iraq:\n${cityList}\nYou can inspect the seal and expiry date before paying.`
          : `گەیاندنی خێرامان هەیە بۆ هەموو شارەکان و پارەدان لە کاتی وەرگرتنە:\n${cityList}\nدەتوانیت پێش پارەدان پاکەتەکە و بەروارەکەی بپشکنیت.`;
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 7. Authenticity / Original / GMP / Warranty
  if (hasAny(q, ["ئەسڵی", "ساختە", "تەقلید", "گەرەنتی", "مۆر", "بەسەرچوون", "gmp", "اصلي", "أصلي", "ضمان", "صلاحية", "تاريخ", "authentic", "original", "fake", "warranty", "expiry", "seal"])) {
    const warranty = product ? pickLang(locale, product.warranty, product.warrantyAr, product.warrantyEn) : "";
    const reply =
      locale === "ar"
        ? `جميع منتجات DermaGlow أصلية ١٠٠٪ ومن مصانع معتمدة بشهادة GMP وتُحفظ في مخازن مكيفة.${warranty ? `\n(${warranty})` : ""} كما يمكنك فحص الختم وتاريخ الصلاحية أمام المندوب قبل الدفع.`
        : locale === "en"
          ? `All DermaGlow supplements are 100% authentic, GMP-certified, and stored in temperature-controlled facilities.${warranty ? ` (${warranty})` : ""} You can inspect the factory seal and expiry date before paying.`
          : `هەموو بەرهەمەکانی DermaGlow ١٠٠٪ ئەسڵین و لە کارگەی پەسەندکراوی GMP دابین دەکرێن و لە پلەی گەرمی گونجاودا هەڵدەگیرێن.${warranty ? `\n(${warranty})` : ""} هەروەها دەتوانیت پێش پارەدان مۆر و بەرواری بەسەرچوون بپشکنیت.`;
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 8. Payment / How to order
  if (hasAny(q, ["پارەدان", "داواکاری", "کڕین", "چۆن بکڕم", "کاش", "دفع", "طلب", "شراء", "كاش", "pay", "payment", "cod", "order", "buy", "checkout"])) {
    const reply =
      locale === "ar"
        ? "الطلب سهل وسريع بدون حساب: اختر التركيز وحجم العبوة، اضغط «أضف إلى السلة»، ثم «إتمام الطلب» وأدخل عنوانك ورقم هاتفك. الدفع نقداً عند الاستلام."
        : locale === "en"
          ? "Ordering is quick with no account needed: select your strength & pack size, click Add to Cart, then Proceed to Checkout and verify your phone. Payment is Cash on Delivery."
          : "داواکردن زۆر ئاسانە و پێویستی بە دروستکردنی هەژمار نییە: خەستی و قەبارەی پاکەت هەڵبژێرە، کلیک لە «زیادکردن بۆ سەبەتە» بکە، پاشان «تەواوکردنی داواکاری». پارەدان لە کاتی وەرگرتنە (COD).";
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 9. Return / Exchange policy
  if (hasAny(q, ["گەڕاندنەوە", "گۆڕین", "استرجاع", "استبدال", "return", "exchange", "refund"])) {
    const reply =
      locale === "ar"
        ? "حفاظاً على السلامة الصحية، يُقبل الاستبدال خلال ٧ أيام فقط للعبوات غير المفتوحة والتي ما زالت بختم المصنع الأصلي، كما يمكنك فحص العبوة قبل الدفع."
        : locale === "en"
          ? "For health and safety reasons, exchanges are accepted within 7 days for unopened bottles with intact factory seals, and you can inspect the bottle before paying."
          : "لەبەر سەلامەتی تەندروستی، لە ماوەی ٧ ڕۆژدا گۆڕینەوە دەکرێت تەنها بۆ ئەو پاکەتانەی مۆری کارگەیان نەکراوەتەوە، هەروەها پێش پارەدان دەتوانیت پاکەتەکە بپشکنیت.";
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // 10. Product benefits / description / ingredients
  if (product && hasAny(q, ["سوود", "بۆچییە", "چییە", "پێکهاتە", "زانیاری", "فوائد", "فائدة", "مكونات", "ما هو", "معلومات", "benefit", "what is", "ingredient", "info", "about", "describe"])) {
    const pName = pickLang(locale, product.name, product.nameAr, product.nameEn);
    const desc = pickLang(locale, product.description, product.descriptionAr, product.descriptionEn);
    const reply =
      locale === "ar"
        ? `معلومات عن «${pName}» (${product.brand}):\n${desc}`
        : locale === "en"
          ? `About "${pName}" (${product.brand}):\n${desc}`
          : `زانیاری لەسەر «${pName}» (${product.brand}):\n${desc}`;
    return NextResponse.json({ answered: true, needsAdmin: false, reply });
  }

  // Unanswered → escalate to admin and ask for phone number
  return NextResponse.json({
    answered: false,
    needsAdmin: true,
    reply: fallbackReply(locale),
  });
}
