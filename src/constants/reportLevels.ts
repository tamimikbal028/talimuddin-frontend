export const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

export const toBanglaDigits = (value: string | number): string => {
  const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);
};

export const parseBanglaNumber = (value: string, max = 31): number => {
  const banglaMap: Record<string, string> = {
    "০": "0",
    "১": "1",
    "২": "2",
    "৩": "3",
    "৪": "4",
    "৫": "5",
    "৬": "6",
    "৭": "7",
    "৮": "8",
    "৯": "9",
  };
  const ascii = value
    .replace(/[০-৯]/g, (ch) => banglaMap[ch] ?? ch)
    .replace(/\D/g, "");
  if (!ascii) return 0;
  return Math.max(0, Math.min(max, Number(ascii)));
};

export const QAIDA_QURAN_LEVELS = [
  "লেভেল ১ (হুরুফ পরিচিতি)",
  "লেভেল ২ (হুরুফ সংযোগ ও হরকত)",
  "লেভেল ৩ (তানভীন ও মাদ্দ)",
  "লেভেল ৪ (সুযোগ ও তাশদীদ)",
  "লেভেল ৫ (কায়দা সমাপ্তি ও নাযেরা শুরু)",
  "লেভেল ৬ (নাযেরা — আম্মাপারা / ১-১৫ পারা)",
  "লেভেল ৭ (সম্পূর্ণ কুরআন নাযেরা / তাজবীদ)",
] as const;

export const DUA_LEVELS = [
  "লেভেল ১ (দৈনন্দিন প্রাথমিক দুআ)",
  "লেভেল ২ (ঘুম ও জাগরণের দুআ)",
  "লেভেল ৩ (ওযু ও মসজিদের দুআ)",
  "লেভেল ৪ (খাবার ও পানীয়ের দুআ)",
  "লেভেল ৫ (নামাযের মাসনূন দুআ)",
  "লেভেল ৬ (সফর ও বিপদের দুআ)",
  "লেভেল ৭ (সকাল-সন্ধ্যার মাসনূন যিকর ও দুআ)",
] as const;

export const OTHER_LESSON_LEVELS = [
  "লেভেল ১ (কালিমা ও মৌলিক আকাইদ)",
  "লেভেল ২ (ওযু ও গোসলের মাসআলা)",
  "লেভেল ৩ (নামাযের ফরয ও ওয়াজিব)",
  "লেভেল ৪ (আদব ও আখলাক)",
  "লেভেল ৫ (নবী-রাসূলদের সংক্ষিপ্ত জীবনী)",
  "লেভেল ৬ (হাদীস মুখস্থ — প্রাথমিক)",
  "লেভেল ৭ (মাসআলা ও সিরাত পাঠ)",
] as const;
