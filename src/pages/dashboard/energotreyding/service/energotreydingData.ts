// Energotreyding sahifasi uchun NAMUNA ma'lumotlar.
// Real tizimga ulanganda shu fayldagi qiymatlar API (1C, AMI/MDMS, billing) javobi bilan almashtiriladi.

export type Tone = "blue" | "green" | "amber" | "red" | "gray";

export const heroKpis = [
  { title: "Elektr energiyasi xaridi", value: "18,42", unit: "mln kVt·soat", note: "Tanlangan davr bo'yicha" },
  { title: "Elektr energiyasi sotilishi", value: "16,87", unit: "mln kVt·soat", note: "Tanlangan davr bo'yicha" },
  { title: "Elektr balansi tafovuti", value: "1,55", unit: "mln kVt·soat", note: "Hisoblangan xarid va sotuv farqi" },
  { title: "Shartnomalar bo'yicha qarzdorlik", value: "126,4", unit: "mlrd so'm", note: "Optom va chakana bozor" },
];

export const secondaryKpis: { title: string; value: string; note: string; tone: Tone; icon: "contracts" | "users" | "payments" | "requests" }[] = [
  { title: "ОРЭМ shartnomalari", value: "128 ta", note: "• 116 faol", tone: "green", icon: "contracts" },
  { title: "РРЭ shartnomalari", value: "42 680 ta", note: "Yuridik iste'molchilar kesimida", tone: "gray", icon: "users" },
  { title: "To'lovlar tushumi", value: "84,6 mlrd", note: "+8,4% oldingi davrga", tone: "green", icon: "payments" },
  { title: "Ochiq arizalar", value: "17 ta", note: "4 tasi kechikkan", tone: "red", icon: "requests" },
];

// Soatlik xarid (reja) va sotuv (fakt), mln kVt·soat
export const planFactHourly = [
  { time: "00:00", plan: 0.95, fact: 0.66 },
  { time: "01:00", plan: 1.0, fact: 0.63 },
  { time: "02:00", plan: 1.05, fact: 0.61 },
  { time: "03:00", plan: 0.88, fact: 0.74 },
  { time: "04:00", plan: 1.22, fact: 0.7 },
  { time: "05:00", plan: 1.26, fact: 0.8 },
  { time: "06:00", plan: 1.3, fact: 0.88 },
  { time: "07:00", plan: 1.5, fact: 0.83 },
  { time: "08:00", plan: 1.38, fact: 0.97 },
  { time: "09:00", plan: 1.66, fact: 1.03 },
  { time: "10:00", plan: 1.55, fact: 0.94 },
  { time: "11:00", plan: 1.74, fact: 1.1 },
  { time: "12:00", plan: 1.6, fact: 1.05 },
  { time: "13:00", plan: 1.7, fact: 1.13 },
  { time: "14:00", plan: 1.79, fact: 1.2 },
  { time: "15:00", plan: 1.71, fact: 1.16 },
  { time: "16:00", plan: 1.77, fact: 1.21 },
  { time: "17:00", plan: 1.83, fact: 1.25 },
];

export const balanceStructure = [
  { name: "Sotuv hajmi", value: 91.6, color: "#2563eb" },
  { name: "Texnologik sarf", value: 5.2, color: "#10b981" },
  { name: "Balans tafovuti", value: 2.1, color: "#f59e0b" },
  { name: "Boshqa", value: 1.1, color: "#cbd5e1" },
];

// РСВ (sutka oldi bozori) va БР (balanslovchi bozor) narxlari, shartli birlik
export const marketPrices = [
  { time: "08:00", rsv: 412, br: 386 },
  { time: "09:00", rsv: 428, br: 395 },
  { time: "10:00", rsv: 419, br: 389 },
  { time: "11:00", rsv: 452, br: 410 },
  { time: "12:00", rsv: 442, br: 403 },
  { time: "13:00", rsv: 472, br: 425 },
  { time: "14:00", rsv: 458, br: 418 },
  { time: "15:00", rsv: 488, br: 438 },
  { time: "16:00", rsv: 476, br: 432 },
  { time: "17:00", rsv: 466, br: 427 },
];

export const gtpLoad = [
  { name: "GTP-01", value: 92 },
  { name: "GTP-02", value: 84 },
  { name: "GTP-03", value: 107 },
  { name: "GTP-04", value: 76 },
  { name: "GTP-05", value: 98 },
];

export const requestsStatus: { name: string; value: number; tone: Tone }[] = [
  { name: "Yuborilgan", value: 32, tone: "blue" },
  { name: "Qabul qilingan", value: 25, tone: "green" },
  { name: "Jarayonda", value: 12, tone: "amber" },
  { name: "Rad etilgan", value: 5, tone: "red" },
];

export const counterpartyDebts: { name: string; contract: string; debt: number; status: string; tone: Tone }[] = [
  { name: "Kontragent A", contract: "ОРЭМ-024", debt: 32.8, status: "Muddati o'tgan", tone: "red" },
  { name: "Kontragent B", contract: "ОРЭМ-031", debt: 21.4, status: "Nazoratda", tone: "amber" },
  { name: "Kontragent C", contract: "РРЭ-118", debt: 14.2, status: "Jadval asosida", tone: "green" },
  { name: "Kontragent D", contract: "РРЭ-206", debt: 9.6, status: "Nazoratda", tone: "amber" },
];

export const contractExecution: { name: string; value: number; tone: Tone }[] = [
  { name: "ОРЭМ", value: 87, tone: "blue" },
  { name: "РРЭ", value: 93, tone: "green" },
  { name: "To'lovlar", value: 79, tone: "amber" },
  { name: "Hujjatlar", value: 96, tone: "green" },
];

export const operationalAlerts: { time: string; direction: string; event: string; department: string; status: string; tone: Tone }[] = [
  { time: "10:14", direction: "GTP-03", event: "Fakt yuklama rejadan 7% yuqori", department: "Dispetcherlik", status: "Ko'rib chiqish", tone: "amber" },
  { time: "09:42", direction: "ОРЭМ", event: "To'lov muddati yaqinlashgan shartnoma", department: "Shartnomalar bo'limi", status: "Amal talab etiladi", tone: "red" },
  { time: "09:18", direction: "РСВ", event: "Soatlik narx indeksi yangilandi", department: "Energotreyding", status: "Yangilandi", tone: "green" },
];
