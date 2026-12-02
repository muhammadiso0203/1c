import { useState } from "react";
import type { ReactNode } from "react";
import {
  Area,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CircleDollarSign, FileText, Inbox, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  balanceStructure,
  contractExecution,
  counterpartyDebts,
  gtpLoad,
  heroKpis,
  marketPrices,
  operationalAlerts,
  planFactHourly,
  requestsStatus,
  secondaryKpis,
} from "./service/energotreydingData";
import type { Tone } from "./service/energotreydingData";

// ---------- Umumiy uslublar ----------

const toneHex: Record<Tone, string> = {
  blue: "#2563eb",
  green: "#10b981",
  amber: "#f59e0b",
  red: "#ef4444",
  gray: "#cbd5e1",
};

const toneText: Record<Tone, string> = {
  blue: "text-blue-600 dark:text-blue-400",
  green: "text-green-600 dark:text-green-400",
  amber: "text-amber-600 dark:text-amber-400",
  red: "text-red-500 dark:text-red-400",
  gray: "text-slate-500 dark:text-slate-400",
};

const toneBadge: Record<Tone, string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
  green: "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-300",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  red: "bg-red-50 text-red-500 dark:bg-red-500/15 dark:text-red-300",
  gray: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
};

const kpiIcons: Record<string, LucideIcon> = {
  contracts: FileText,
  users: UserRound,
  payments: CircleDollarSign,
  requests: Inbox,
};

const AXIS_TICK = { fill: "#94a3b8", fontSize: 12 };
const GRID_STROKE = "#e2e8f0";

const tooltipStyle = {
  borderRadius: "8px",
  border: "1px solid #e2e8f0",
  backgroundColor: "rgba(255, 255, 255, 0.98)",
  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
  padding: "10px 12px",
  fontSize: 13,
};

const Card = ({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: ReactNode; className?: string }) => (
  <div className={`bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-[12px] p-5 transition-colors duration-300 ${className}`}>
    <h3 className="text-[16px] font-semibold text-slate-900 dark:text-white">{title}</h3>
    {subtitle && <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
    <div className="mt-4">{children}</div>
  </div>
);

const SectionTitle = ({ title, note }: { title: string; note?: string }) => (
  <div className="flex items-end justify-between gap-4 mt-10 mb-4">
    <h2 className="text-[20px] font-bold text-slate-900 dark:text-white">{title}</h2>
    {note && <span className="text-[13px] text-slate-500 dark:text-slate-400">{note}</span>}
  </div>
);

const LegendDots = ({ items }: { items: { label: string; color: string }[] }) => (
  <div className="flex items-center gap-5 mt-3">
    {items.map((i) => (
      <div key={i.label} className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-300">
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: i.color }} />
        {i.label}
      </div>
    ))}
  </div>
);

// Gorizontal progress-satr (GTP yuklama, arizalar, shartnomalar ijrosi uchun)
const BarRow = ({ label, value, max, tone, suffix = "" }: { label: string; value: number; max: number; tone: Tone; suffix?: string }) => (
  <div className="grid grid-cols-[110px_1fr_48px] items-center gap-4">
    <span className="text-[13px] text-slate-600 dark:text-slate-300 truncate">{label}</span>
    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${Math.min(100, (value / max) * 100)}%`, backgroundColor: toneHex[tone] }}
      />
    </div>
    <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
      {value}
      {suffix}
    </span>
  </div>
);

const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${toneBadge[tone]}`}>
    {children}
  </span>
);

// Yuklama rejaga nisbatan rang: 100% dan yuqori — sariq (ogohlantirish), 90–100% — ko'k, 90% dan past — yashil
const gtpTone = (v: number): Tone => (v > 100 ? "amber" : v >= 90 ? "blue" : "green");

// ---------- Sahifa ----------

const SLICES = ["Kunlik", "Haftalik", "Oylik"] as const;

const Energotreyding = () => {
  const [slice, setSlice] = useState<(typeof SLICES)[number]>("Kunlik");
  const requestsMax = Math.max(...requestsStatus.map((r) => r.value));

  return (
    <>
      {/* Kesim va monitoring holati */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="text-[14px] font-medium text-slate-700 dark:text-slate-300">Kesim:</span>
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
            {SLICES.map((s) => (
              <button
                key={s}
                onClick={() => setSlice(s)}
                className={`px-4 py-1.5 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                  slice === s
                    ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 text-[13px] font-semibold text-green-600 dark:text-green-400">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Ma'lumotlar monitoringi
        </div>
      </div>

      {/* Asosiy KPI (ko'k kartalar) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        {heroKpis.map((k) => (
          <div
            key={k.title}
            className="min-w-0 rounded-[14px] p-6 text-white bg-gradient-to-br from-blue-600 to-blue-500 shadow-[0_8px_20px_-10px_rgba(37,99,235,0.7)]"
          >
            <p className="text-[14px] text-blue-50/90">{k.title}</p>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-1.5 leading-tight">
              <span className="text-[30px] font-bold tabular-nums">{k.value}</span>
              <span className="text-[16px] font-semibold text-blue-50/95 whitespace-nowrap">{k.unit}</span>
            </p>
            <p className="text-[13px] text-blue-50/80 mt-3">{k.note}</p>
          </div>
        ))}
      </div>

      {/* Qo'shimcha KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
        {secondaryKpis.map((k) => {
          const Icon = kpiIcons[k.icon];
          return (
            <div
              key={k.title}
              className="flex justify-between bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-[12px] p-5 transition-colors duration-300 group"
            >
              <div>
                <p className="text-[14px] text-slate-500 dark:text-slate-400">{k.title}</p>
                <p className="text-[26px] font-bold text-slate-900 dark:text-white mt-2 leading-tight">{k.value}</p>
                <p className={`text-[13px] mt-2 ${toneText[k.tone]}`}>{k.note}</p>
              </div>
              <div className="w-11 h-11 shrink-0 rounded-[10px] bg-[#f0f5ff] dark:bg-blue-900/40 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Operativ monitoring */}
      <SectionTitle title="Operativ monitoring" note="Namuna ma'lumotlar • real tizimga ulanganda API orqali yangilanadi" />

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4">
        <Card title="Elektr energiyasi: reja va fakt" subtitle="Soatlik xarid/sotuv hajmi, mln kVt·soat">
          <div className="h-[190px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={planFactHourly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="etPlanFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={GRID_STROKE} />
                <XAxis dataKey="time" tick={AXIS_TICK} tickLine={false} axisLine={false} interval={3} dy={8} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} domain={[0, 2]} ticks={[0, 0.5, 1, 1.5, 2]} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${Number(v).toFixed(2)} mln kVt·soat`} />
                <Area type="linear" dataKey="plan" name="Xarid / reja" stroke="#2563eb" strokeWidth={2.5} fill="url(#etPlanFill)" dot={false} animationDuration={1200} />
                <Line type="linear" dataKey="fact" name="Sotuv / fakt" stroke="#10b981" strokeWidth={2.5} dot={false} animationDuration={1200} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <LegendDots items={[{ label: "Xarid / reja", color: "#2563eb" }, { label: "Sotuv / fakt", color: "#10b981" }]} />
        </Card>

        <Card title="Elektr energiyasi balansi" subtitle="Xarid qilingan energiyaning taqsimlanishi">
          <div className="flex items-center justify-center gap-8 flex-wrap h-full">
            <div className="relative w-[160px] h-[160px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={balanceStructure}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={78}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                    animationDuration={1200}
                  >
                    {balanceStructure.map((b) => (
                      <Cell key={b.name} fill={b.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-[20px] font-bold text-slate-900 dark:text-white">100%</span>
              </div>
            </div>
            <div className="space-y-2">
              {balanceStructure.map((b) => (
                <div key={b.name}>
                  <div className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                    {b.name}
                  </div>
                  <p className="text-[15px] font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {b.value.toLocaleString("uz-UZ", { minimumFractionDigits: 1 })}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <Card title="РСВ va БР bozor narxlari" subtitle="Narx dinamikasi • shartli birlik">
          <div className="h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={marketPrices} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID_STROKE} />
                <XAxis dataKey="time" tick={AXIS_TICK} tickLine={false} axisLine={false} interval={3} dy={8} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} domain={[360, 500]} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="linear" dataKey="rsv" name="РСВ" stroke="#2563eb" strokeWidth={2.5} dot={false} animationDuration={1200} />
                <Line type="linear" dataKey="br" name="БР" stroke="#f59e0b" strokeWidth={2.5} dot={false} animationDuration={1200} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <LegendDots items={[{ label: "РСВ", color: "#2563eb" }, { label: "БР", color: "#f59e0b" }]} />
        </Card>

        <Card title="GTP bo'yicha yuklama" subtitle="Fakt yuklama / reja, foizda">
          <div className="space-y-4">
            {gtpLoad.map((g) => (
              <BarRow key={g.name} label={g.name} value={g.value} max={100} tone={gtpTone(g.value)} suffix="%" />
            ))}
          </div>
        </Card>

        <Card title="Arizalar monitoringi" subtitle="Joriy holat bo'yicha">
          <div className="space-y-4">
            {requestsStatus.map((r) => (
              <BarRow key={r.name} label={r.name} value={r.value} max={requestsMax} tone={r.tone} />
            ))}
          </div>
        </Card>
      </div>

      {/* Shartnomalar va moliyaviy nazorat */}
      <SectionTitle title="Shartnomalar va moliyaviy nazorat" note="Optom va chakana bozor kesimida" />

      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4">
        <Card title="Kontragentlar bo'yicha qarzdorlik" subtitle="Eng yuqori qarzdorlikka ega kontragentlar • mlrd so'm">
          <div className="overflow-x-auto">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-gray-200 dark:border-slate-700">
                  <th className="font-medium py-3 px-2">Kontragent</th>
                  <th className="font-medium py-3 px-2">Shartnoma</th>
                  <th className="font-medium py-3 px-2 text-right">Qarzdorlik</th>
                  <th className="font-medium py-3 px-2">Holat</th>
                </tr>
              </thead>
              <tbody>
                {counterpartyDebts.map((d) => (
                  <tr key={d.contract} className="border-b border-gray-100 dark:border-slate-700/60 text-slate-800 dark:text-slate-200">
                    <td className="py-3.5 px-2">{d.name}</td>
                    <td className="py-3.5 px-2">{d.contract}</td>
                    <td className="py-3.5 px-2 text-right tabular-nums">{d.debt.toLocaleString("uz-UZ", { minimumFractionDigits: 1 })}</td>
                    <td className="py-3.5 px-2">
                      <Badge tone={d.tone}>{d.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Shartnomalar ijrosi" subtitle="Majburiyatlar va to'lovlar nisbati">
          <div className="space-y-4">
            {contractExecution.map((c) => (
              <BarRow key={c.name} label={c.name} value={c.value} max={100} tone={c.tone} suffix="%" />
            ))}
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-6">
            Foizlar namuna ko'rsatkichlari bo'lib, amaldagi hisoblash metodikasi tasdiqlangach aniqlashtiriladi.
          </p>
        </Card>
      </div>

      {/* Operativ ogohlantirishlar */}
      <SectionTitle title="Operativ ogohlantirishlar" />

      <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-[12px] p-6 overflow-x-auto transition-colors duration-300">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-gray-200 dark:border-slate-700">
              <th className="font-medium py-3 px-2 w-[90px]">Vaqt</th>
              <th className="font-medium py-3 px-2 w-[130px]">Yo'nalish</th>
              <th className="font-medium py-3 px-2">Hodisa</th>
              <th className="font-medium py-3 px-2">Mas'ul bo'lim</th>
              <th className="font-medium py-3 px-2">Holat</th>
            </tr>
          </thead>
          <tbody>
            {operationalAlerts.map((a) => (
              <tr key={`${a.time}-${a.direction}`} className="border-b border-gray-100 dark:border-slate-700/60 text-slate-800 dark:text-slate-200">
                <td className="py-3.5 px-2 tabular-nums">{a.time}</td>
                <td className="py-3.5 px-2">{a.direction}</td>
                <td className="py-3.5 px-2">{a.event}</td>
                <td className="py-3.5 px-2">{a.department}</td>
                <td className="py-3.5 px-2">
                  <Badge tone={a.tone}>{a.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-6 leading-relaxed">
        Eslatma: ushbu sahifa TZ asosida ishlab chiqilgan interaktiv dizayn prototipi. Ko'rsatilgan raqamlar va kontragent nomlari
        namuna uchun kiritilgan, real korxona ma'lumotlari emas. Ishchi tizimda ko'rsatkichlar 1C, AMI/MDMS (CAS), billing va
        Energotreyding ma'lumot manbalari bilan integratsiya qilinishi lozim.
      </p>
    </>
  );
};

export default Energotreyding;
