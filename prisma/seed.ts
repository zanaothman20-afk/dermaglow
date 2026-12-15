/* Seed: categories, cities, couriers, first admin and 8 vitamins & minerals products in Kurdish, Arabic & English. */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const F = {
  gold: { name: "5000 IU", hex: "#d4a017" },
  amber: { name: "2000 IU", hex: "#f59e0b" },
  classic: { name: "کلاسیک (بێ تام)", hex: "#1f724e" },
  lemon: { name: "تامی لیمۆ", hex: "#eab308" },
  glycinate: { name: "400mg گلایسینەیت", hex: "#0f766e" },
  zinc50: { name: "50mg + Vit C", hex: "#0284c7" },
  zinc30: { name: "30mg ڕۆژانە", hex: "#38bdf8" },
  women: { name: "فۆرموولای خانمان", hex: "#db2777" },
  men: { name: "فۆرموولای پیاوان", hex: "#1d4ed8" },
  berry: { name: "تامی توو (Berry)", hex: "#7c3aed" },
};

const categories = [
  { slug: "vitamins", name: "ڤیتامینەکان", nameAr: "الفيتامينات", nameEn: "Vitamins", sort: 1 },
  { slug: "minerals", name: "کانزاکان", nameAr: "المعادن", nameEn: "Minerals", sort: 2 },
  { slug: "omega-heart", name: "ئۆمێگا-٣ و دڵ", nameAr: "أوميغا-٣ والقلب", nameEn: "Omega-3 & Heart", sort: 3 },
  { slug: "multivitamins", name: "مەڵتیڤیتامین", nameAr: "ملتي فيتامين", nameEn: "Multivitamins", sort: 4 },
  { slug: "skin-hair", name: "پێست، قژ و کۆلاجین", nameAr: "البشرة والشعر والكولاجين", nameEn: "Skin, Hair & Collagen", sort: 5 },
];

const cities = [
  ["سلێمانی", "السليمانية", "Sulaymaniyah", 3000],
  ["هەولێر", "أربيل", "Erbil", 5000],
  ["دهۆک", "دهوك", "Duhok", 5000],
  ["هەڵەبجە", "حلبجة", "Halabja", 4000],
  ["کەرکوک", "كركوك", "Kirkuk", 5000],
  ["ڕانیە", "رانية", "Ranya", 5000],
  ["زاخۆ", "زاخو", "Zakho", 6000],
  ["بەغدا", "بغداد", "Baghdad", 7000],
  ["شارەکانی تری عێراق", "مدن العراق الأخرى", "Other Iraqi Cities", 8000],
] as const;

type SeedProduct = {
  slug: string; name: string; nameAr: string; nameEn: string; brand: string; cat: string;
  material: string; materialLabel: string; materialLabelAr: string; materialLabelEn: string;
  avgCost: number; price: number; compareAtPrice?: number; stock: number;
  warranty: string; warrantyAr: string; warrantyEn: string;
  dimensions: string; dimensionsAr: string; dimensionsEn: string;
  colors: { name: string; hex: string }[]; sizes: string[]; images: string[]; videoUrl?: string;
  description: string; descriptionAr: string; descriptionEn: string;
  careTips: string; careTipsAr: string; careTipsEn: string;
};

const products: SeedProduct[] = [
  {
    slug: "vitamin-d3-k2-mk7",
    name: "ڤیتامین D3 + K2 (MK-7) بۆ ئێسک و بەرگری",
    nameAr: "فيتامين D3 + K2 (MK-7) للعظام والمناعة",
    nameEn: "Vitamin D3 + K2 (MK-7) Bone & Immune Support",
    brand: "DermaGlow Labs", cat: "vitamins", material: "softgel",
    materialLabel: "کپسولی نەرم بە زەیتی زەیتوونی سروشتی",
    materialLabelAr: "كبسولات هلامية بزيت الزيتون العضوي",
    materialLabelEn: "Cold-Pressed Olive Oil Softgels",
    avgCost: 14000, price: 24000, compareAtPrice: 30000, stock: 26,
    warranty: "١٠٠٪ ئەسڵی • بڕوانامەی GMP و FDA",
    warrantyAr: "أصلي ١٠٠٪ • معتمد GMP و FDA",
    warrantyEn: "100% Authentic • GMP & Lab-Tested",
    dimensions: "ڕۆژانە ١ کپسول لەگەڵ نان",
    dimensionsAr: "كبسولة واحدة يومياً مع الوجبة",
    dimensionsEn: "1 Softgel daily with a meal",
    colors: [F.gold, F.amber], sizes: ["60 کپسول", "120 کپسول"],
    images: [U("photo-1584308666744-24d5c474f2ae"), U("photo-1550572017-edd951aa8f72")],
    description: "تێکەڵەیەکی هاوسەنگی ڤیتامین D3 و K2 (MK-7) بۆ بەهێزکردنی سیستەمی بەرگری، باشترکردنی هەڵمژینی کالیسیۆم و پاراستنی تەندروستی ئێسک و دڵ.",
    descriptionAr: "تركيبة متوازنة من فيتامين D3 و K2 (MK-7) لتعزيز المناعة وتحسين امتصاص الكالسيوم ودعم صحة العظام والقلب.",
    descriptionEn: "Synergistic Vitamin D3 & K2 (MK-7) formula designed to support immune defense, calcium absorption, and bone & cardiovascular health.",
    careTips: "لە شوێنێکی فێنک و وشک و دوور لە تیشکی خۆر هەڵبگیرێت.",
    careTipsAr: "يُحفظ في مكان بارد وجاف بعيداً عن أشعة الشمس.",
    careTipsEn: "Store in a cool, dry place away from direct sunlight.",
  },
  {
    slug: "triple-strength-omega-3",
    name: "ئۆمێگا-٣ سێ هێندە خەست (EPA 900mg / DHA 600mg)",
    nameAr: "أوميغا-٣ ثلاثي القوة (EPA 900mg / DHA 600mg)",
    nameEn: "Triple Strength Omega-3 Fish Oil (EPA + DHA)",
    brand: "Nordic Pure", cat: "omega-heart", material: "softgel",
    materialLabel: "کپسولی نەرمی بێ بۆنی ماسی (Enteric Coated)",
    materialLabelAr: "كبسولات هلامية بدون طعم السمك",
    materialLabelEn: "Burpless Enteric-Coated Softgels",
    avgCost: 19000, price: 34000, compareAtPrice: 40000, stock: 20,
    warranty: "پاڵێوراو لە جیوە • بڕوانامەی IFOS",
    warrantyAr: "منقى من المعادن الثقيلة • معتمد IFOS",
    warrantyEn: "Molecularly Distilled • IFOS 5-Star",
    dimensions: "ڕۆژانە ١–٢ کپسول لەگەڵ ژەمی سەرەکی",
    dimensionsAr: "١–٢ كبسولة يومياً مع الوجبة الرئيسية",
    dimensionsEn: "1–2 Softgels daily with food",
    colors: [F.lemon, F.classic], sizes: ["60 کپسول", "120 کپسول"],
    images: [U("photo-1577401239170-897942555fb3"), U("photo-1584308666744-24d5c474f2ae")],
    description: "زەیتی ماسی خەست و پاکی دەریای قووڵ بۆ تەندروستی دڵ، چالاکی مێشک، کەمکردنەوەی هەوکردن و گەشاوەیی پێست بەبێ هیچ بۆنێکی بێزارکەر.",
    descriptionAr: "زيت سمك نقي عالي التركيز لدعم صحة القلب والذاكرة وتقليل الالتهابات ونضارة البشرة بدون أي طعم غير مرغوب.",
    descriptionEn: "Ultra-pure deep-sea fish oil delivering high-potency EPA and DHA for heart, brain, joint, and skin health without fishy aftertaste.",
    careTips: "لەگەڵ ژەمی خواردن بخورێت و لە خوار ٢٥ پلەی سیلیزی هەڵبگیرێت.",
    careTipsAr: "يُؤخذ مع الطعام ويُحفظ في درجة حرارة أقل من ٢٥ مئوية.",
    careTipsEn: "Take with meals and store below 25°C.",
  },
  {
    slug: "magnesium-glycinate-400mg",
    name: "مەگنیسیۆم گلایسینەیت ٤٠٠ مگم (خەو و ئارامی)",
    nameAr: "مغنيسيوم جلايسينات ٤٠٠ ملغم (للنوم والاسترخاء)",
    nameEn: "Magnesium Glycinate 400mg (Sleep & Calm)",
    brand: "PureBio", cat: "minerals", material: "capsule",
    materialLabel: "کپسولی ڕووەکی (بەرزترین ڕێژەی هەڵمژین)",
    materialLabelAr: "كبسولات نباتية سريعة الامتصاص",
    materialLabelEn: "Chelated Veggie Capsules (High Absorption)",
    avgCost: 16000, price: 29000, stock: 22,
    warranty: "١٠٠٪ بێ گڵوتین و GMO • بڕوانامەی GMP",
    warrantyAr: "خالٍ من الغلوتين • معتمد GMP",
    warrantyEn: "Non-GMO, Gluten-Free • GMP Certified",
    dimensions: "شەوان ٢ کپسول ٣٠ خولەک پێش خەوتن",
    dimensionsAr: "كبسولتان مساءً قبل النوم بـ ٣٠ دقيقة",
    dimensionsEn: "2 Capsules 30 min before bedtime",
    colors: [F.glycinate], sizes: ["60 کپسول", "120 کپسول"],
    images: [U("photo-1550572017-edd951aa8f72"), U("photo-1607619056574-7b8d3ee536b2")],
    description: "باشترین جۆری مەگنیسیۆم بۆ کەمکردنەوەی سترێس، قووڵکردنەوەی خەو، ئارامکردنەوەی ماسولکە و دەمارەکان بەبێ ئەوەی گەدە تێکبدات.",
    descriptionAr: "أفضل أشكال المغنيسيوم لتقليل التوتر وتحسين جودة النوم وإرخاء العضلات والأعصاب بلطف على المعدة.",
    descriptionEn: "Gentle, chelated Magnesium Glycinate formulated for deep restorative sleep, nervous system calm, and muscle recovery.",
    careTips: "باشترین کات شەوانە پێش خەوتن؛ دوور لە دەستی منداڵان هەڵبگیرێت.",
    careTipsAr: "أفضل وقت قبل النوم؛ يُحفظ بعيداً عن متناول الأطفال.",
    careTipsEn: "Best taken in the evening; keep out of reach of children.",
  },
  {
    slug: "zinc-picolinate-vitamin-c",
    name: "زینک پیکۆلینەیت + ڤیتامین C (بەرگری و پێست)",
    nameAr: "زنك بيكولينات + فيتامين C (للمناعة والبشرة)",
    nameEn: "Zinc Picolinate + Vitamin C (Immunity & Clear Skin)",
    brand: "DermaGlow Labs", cat: "minerals", material: "capsule",
    materialLabel: "کپسولی ڕووەکی (Veggie Caps)",
    materialLabelAr: "كبسولات نباتية (Veggie Caps)",
    materialLabelEn: "Vegan Capsules",
    avgCost: 11000, price: 21000, compareAtPrice: 25000, stock: 30,
    warranty: "١٠٠٪ ئەسڵی • پشکنینی تاقیگەیی",
    warrantyAr: "أصلي ١٠٠٪ • مفحوص مخبرياً",
    warrantyEn: "100% Authentic • Third-Party Lab Tested",
    dimensions: "ڕۆژانە ١ کپسول لەگەڵ ژەمی خواردن",
    dimensionsAr: "كبسولة واحدة يومياً مع الطعام",
    dimensionsEn: "1 Capsule daily with food",
    colors: [F.zinc50, F.zinc30], sizes: ["60 کپسول", "120 کپسول"],
    images: [U("photo-1607619056574-7b8d3ee536b2"), U("photo-1584308666744-24d5c474f2ae")],
    description: "زینکی پیکۆلینەیت بە هەڵمژینی بەرز لەگەڵ ڤیتامین C بۆ بەهێزکردنی بەرگری، کەمکردنەوەی زیپکە و پشتگیری تەندروستی قژ و نینۆک.",
    descriptionAr: "زنك بيكولينات عالي الامتصاص مع فيتامين C لدعم المناعة وصفاء البشرة وتقوية الشعر والأظافر.",
    descriptionEn: "Highly bioavailable Zinc Picolinate paired with Vitamin C to support immune health, skin clarity, and cellular repair.",
    careTips: "هەمیشە لەگەڵ نان بخورێت، نەک لەسەر گەدەی بەتاڵ.",
    careTipsAr: "يُؤخذ دائماً مع الطعام وليس على معدة فارغة.",
    careTipsEn: "Always take with a meal, not on an empty stomach.",
  },
  {
    slug: "daily-multivitamin-complete",
    name: "مەڵتیڤیتامینی تەواوی ڕۆژانە (٢٥ ڤیتامین و کانزا)",
    nameAr: "ملتي فيتامين يومي متكامل (٢٥ فيتامين ومعدن)",
    nameEn: "Daily Complete Multivitamin (25 Essential Nutrients)",
    brand: "VitaCore", cat: "multivitamins", material: "tablet",
    materialLabel: "تابلێتی ڕووپۆشکراوی ئاسان بۆ قووتدان",
    materialLabelAr: "أقراص مغلفة سهلة البلع",
    materialLabelEn: "Easy-Swallow Coated Tablets",
    avgCost: 15000, price: 27000, stock: 24,
    warranty: "١٠٠٪ ئەسڵی • بڕوانامەی GMP",
    warrantyAr: "أصلي ١٠٠٪ • معتمد GMP",
    warrantyEn: "100% Authentic • GMP Certified",
    dimensions: "ڕۆژانە ١ حەب لەگەڵ نانی بەیانی",
    dimensionsAr: "قرص واحد يومياً مع الإفطار",
    dimensionsEn: "1 Tablet daily with breakfast",
    colors: [F.women, F.men], sizes: ["60 حەب", "90 حەب"],
    images: [U("photo-1587854692152-cbe660dbde88"), U("photo-1550572017-edd951aa8f72")],
    description: "فۆرموولای تایبەت بە خانمان و پیاوان کە هەموو ڤیتامینەکانی A، C، D3، E، B-Complex، زینک، سیلینیۆم و کانزا سەرەکییەکان بۆ وزەی ڕۆژانە لەخۆدەگرێت.",
    descriptionAr: "تركيبة مخصصة للنساء والرجال تحتوي على ٢٥ فيتامين ومعدن أساسي لدعم الطاقة والمناعة والنشاط اليومي.",
    descriptionEn: "Tailored Women's & Men's daily multivitamin with 25 essential vitamins and minerals for everyday energy, immunity, and vitality.",
    careTips: "بەیانیان لەگەڵ پەرداخێک ئاو و خواردن بخورێت.",
    careTipsAr: "يُؤخذ صباحاً مع كوب ماء ووجبة الإفطار.",
    careTipsEn: "Take in the morning with water and breakfast.",
  },
  {
    slug: "biotin-collagen-glow",
    name: "بایۆتین ١٠,٠٠٠ + کۆلاجین (پێست، قژ و نینۆک)",
    nameAr: "بيوتين ١٠,٠٠٠ + كولاجين (للبشرة والشعر والأظافر)",
    nameEn: "Biotin 10,000 mcg + Marine Collagen Glow",
    brand: "DermaGlow Labs", cat: "skin-hair", material: "capsule",
    materialLabel: "کپسولی ڕووەکی + هیالورۆنیک ئەسید",
    materialLabelAr: "كبسولات نباتية + حمض الهيالورونيك",
    materialLabelEn: "Veggie Capsules + Hyaluronic Acid",
    avgCost: 18000, price: 32000, compareAtPrice: 38000, stock: 18,
    warranty: "١٠٠٪ ئەسڵی • فۆرموولای کلینیکی",
    warrantyAr: "أصلي ١٠٠٪ • تركيبة سريرية",
    warrantyEn: "100% Authentic • Clinical Beauty Formula",
    dimensions: "ڕۆژانە ٢ کپسول لەگەڵ ئاو",
    dimensionsAr: "كبسولتان يومياً مع الماء",
    dimensionsEn: "2 Capsules daily with water",
    colors: [F.classic, F.berry], sizes: ["60 کپسول", "120 کپسول"],
    images: [U("photo-1612817288484-6f916006741a"), U("photo-1584308666744-24d5c474f2ae")],
    description: "بایۆتینی خەست لەگەڵ کۆلاجینی پێپتاید، ڤیتامین C و هیالورۆنیک ئەسید بۆ ڕاگرتنی هەڵوەرینی قژ، توندکردنەوە و گەشاوەیی پێست.",
    descriptionAr: "بيوتين عالي التركيز مع ببتيدات الكولاجين وفيتامين C وحمض الهيالورونيك لتقليل تساقط الشعر وإشراقة البشرة.",
    descriptionEn: "High-potency Biotin with Collagen Peptides, Vitamin C, and Hyaluronic Acid for radiant skin, thicker hair, and stronger nails.",
    careTips: "بۆ ئەنجامی باشتر لانیکەم ٢–٣ مانگ بە بەردەوامی بەکاربهێنرێت و ئاوی پێویست بخورێتەوە.",
    careTipsAr: "لأفضل النتائج يُنصح بالاستمرار لمدة ٢–٣ أشهر مع شرب كمية كافية من الماء.",
    careTipsEn: "Use consistently for 2–3 months and stay well hydrated.",
  },
  {
    slug: "active-methyl-b-complex",
    name: "ڤیتامین B-Complex + B12 (مێسیلکۆبالامین)",
    nameAr: "فيتامين B-Complex + B12 النشط (للطاقة والأعصاب)",
    nameEn: "Active Methyl B-Complex + B12 (Energy & Focus)",
    brand: "BioVital", cat: "vitamins", material: "capsule",
    materialLabel: "کپسولی ڕووەکی چالاک (Methylated)",
    materialLabelAr: "كبسولات نباتية بالصيغة النشطة",
    materialLabelEn: "Bioavailable Methylated Veggie Caps",
    avgCost: 13000, price: 23000, stock: 16,
    warranty: "١٠٠٪ ئەسڵی • بڕوانامەی GMP",
    warrantyAr: "أصلي ١٠٠٪ • معتمد GMP",
    warrantyEn: "100% Authentic • GMP Certified",
    dimensions: "ڕۆژانە ١ کپسول بەیانیان",
    dimensionsAr: "كبسولة واحدة صباحاً",
    dimensionsEn: "1 Capsule daily in the morning",
    colors: [F.classic], sizes: ["60 کپسول", "100 کپسول"],
    images: [U("photo-1585435557343-3b092031a831"), U("photo-1587854692152-cbe660dbde88")],
    description: "هەموو ٨ جۆرەکەی ڤیتامین B بە شێوە چالاکەکەی (B12 و Folate) بۆ نەهێشتنی ماندوێتی، بەهێزکردنی یادەوەری و پاراستنی تەندروستی دەمارەکان.",
    descriptionAr: "جميع فيتامينات B الثمانية بالصيغة النشطة لتقليل التعب ودعم التركيز وصحة الأعصاب.",
    descriptionEn: "Full-spectrum methylated B vitamins including Methyl B12 and Folate to combat fatigue and fuel nervous system health.",
    careTips: "بەیانیان یان نیوەڕۆ بخورێت تا کاریگەری لەسەر خەوی شەو نەبێت.",
    careTipsAr: "يُفضل تناوله صباحاً لتجنب الأرق ليلاً.",
    careTipsEn: "Take in the morning or early afternoon to avoid disrupting sleep.",
  },
  {
    slug: "gentle-iron-folic-acid",
    name: "ئاسنی نەرم ٢٥ مگم + فۆلیک ئەسید و ڤیتامین C",
    nameAr: "حديد لطيف ٢٥ ملغم + حمض الفوليك وفيتامين C",
    nameEn: "Gentle Iron Bisglycinate 25mg + Folate & Vit C",
    brand: "PureBio", cat: "minerals", material: "capsule",
    materialLabel: "ئاسنی بیسگلایسینەیت (بێ قەبزی)",
    materialLabelAr: "حديد بيسجلايسينات لطيف على المعدة",
    materialLabelEn: "Non-Constipating Iron Bisglycinate Caps",
    avgCost: 12000, price: 22000, stock: 14,
    warranty: "١٠٠٪ ئەسڵی • پشکنینی تاقیگەیی",
    warrantyAr: "أصلي ١٠٠٪ • مفحوص مخبرياً",
    warrantyEn: "100% Authentic • Lab Verified",
    dimensions: "ڕۆژانە ١ کپسول",
    dimensionsAr: "كبسولة واحدة يومياً",
    dimensionsEn: "1 Capsule daily",
    colors: [F.classic], sizes: ["60 کپسول", "90 کپسول"],
    images: [U("photo-1584308666744-24d5c474f2ae"), U("photo-1607619056574-7b8d3ee536b2")],
    description: "ئاسنی نەرم کە نابێتە هۆی قەبزی یان ئازاری گەدە، لەگەڵ ڤیتامین C و فۆلیک ئەسید بۆ باشترکردنی خوێن و کەمکردنەوەی بێهێزی.",
    descriptionAr: "حديد لطيف لا يسبب الإمساك أو اضطراب المعدة، مع فيتامين C وحمض الفوليك لدعم الدم وتقليل الإرهاق.",
    descriptionEn: "Gentle, non-constipating Iron Bisglycinate combined with Vitamin C and Folate to support healthy red blood cells and energy.",
    careTips: "٢ کاتژمێر دوور لە چا، قاوە و بەرهەمە شیرەمەنییەکان بخورێت.",
    careTipsAr: "يُؤخذ بعيداً عن الشاي والقهوة ومشتقات الحليب بساعتين.",
    careTipsEn: "Take 2 hours away from tea, coffee, or dairy products.",
  },
];

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL ?? "admin@dermaglow.com";
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 10) throw new Error("Set SEED_ADMIN_PASSWORD (min 10 chars) in .env");
  await db.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
  });

  for (const c of categories) await db.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  for (const [i, [name, nameAr, nameEn, fee]] of cities.entries())
    await db.city.upsert({ where: { name }, update: { nameAr, nameEn }, create: { name, nameAr, nameEn, deliveryFee: fee, sort: i } });
  for (const name of ["FastEx", "کۆمپانیای گەیاندنی کوردستان", "Miswag Delivery"])
    await db.courier.upsert({ where: { name }, update: {}, create: { name } });

  const catMap = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));
  let barcodeSeq = 1;
  for (const [pi, p] of products.entries()) {
    const existing = await db.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      await db.product.update({
        where: { id: existing.id },
        data: {
          nameAr: p.nameAr, nameEn: p.nameEn,
          materialLabelAr: p.materialLabelAr, materialLabelEn: p.materialLabelEn,
          descriptionAr: p.descriptionAr, descriptionEn: p.descriptionEn,
          careTipsAr: p.careTipsAr, careTipsEn: p.careTipsEn,
          dimensionsAr: p.dimensionsAr, dimensionsEn: p.dimensionsEn,
          warrantyAr: p.warrantyAr, warrantyEn: p.warrantyEn,
        },
      });
      continue;
    }
    const combos = p.colors.flatMap((c) => p.sizes.map((s) => ({ c, s })));
    const per = Math.floor(p.stock / combos.length);
    let rest = p.stock - per * combos.length;
    await db.product.create({
      data: {
        slug: p.slug, name: p.name, nameAr: p.nameAr, nameEn: p.nameEn, brand: p.brand, categoryId: catMap[p.cat],
        material: p.material, materialLabel: p.materialLabel, materialLabelAr: p.materialLabelAr, materialLabelEn: p.materialLabelEn,
        description: p.description, descriptionAr: p.descriptionAr, descriptionEn: p.descriptionEn,
        careTips: p.careTips, careTipsAr: p.careTipsAr, careTipsEn: p.careTipsEn,
        dimensions: p.dimensions, dimensionsAr: p.dimensionsAr, dimensionsEn: p.dimensionsEn,
        warranty: p.warranty, warrantyAr: p.warrantyAr, warrantyEn: p.warrantyEn,
        price: p.price, compareAtPrice: p.compareAtPrice, avgCost: p.avgCost, videoUrl: p.videoUrl,
        images: { create: p.images.map((url, sort) => ({ url, sort })) },
        variants: {
          create: combos.map(({ c, s }) => {
            const stock = per + (rest-- > 0 ? 1 : 0);
            return {
              colorName: c.name, colorHex: c.hex, size: s, stock,
              barcode: `3${String(pi + 1).padStart(4, "0")}${String(barcodeSeq++).padStart(7, "0")}`,
            };
          }),
        },
      },
    });
  }
  console.log("✓ DermaGlow seed complete (ckb/ar/en). Admin:", email);
}

main().finally(() => db.$disconnect());
