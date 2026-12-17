import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { adminHref } from "@/lib/adminpath";
import { money } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/orders";
import { methodLabel } from "@/lib/pay";

export const dynamic = "force-dynamic";

const RANGES = [
  ["today", "Today", 1],
  ["7", "7 days", 7],
  ["30", "30 days", 30],
  ["90", "90 days", 90],
  ["365", "1 year", 365],
] as const;

const PK = 5 * 3600 * 1000; // Pakistan time, UTC+5, no daylight saving
const dayKey = (d: Date) => new Date(d.getTime() + PK).toISOString().slice(0, 10);
const startOfPkDay = (d: Date) => new Date(Math.floor((d.getTime() + PK) / 86400000) * 86400000 - PK);
const pct = (a: number, b: number) => (b === 0 ? (a === 0 ? 0 : null) : Math.round(((a - b) / b) * 100));

type Row = {
  createdAt: Date; status: string; paymentStatus: string; paymentMethod: string;
  total: number; city: string; receiptUrl: string;
  items: { name: string; qty: number; price: number }[];
};

function summarize(rows: Row[]) {
  const valid = rows.filter((o) => o.status !== "CANCELLED");
  const sales = valid.reduce((n, o) => n + o.total, 0);
  const collected = valid
    .filter((o) => o.paymentStatus === "PAID" || (o.paymentMethod === "COD" && o.status === "DELIVERED"))
    .reduce((n, o) => n + o.total, 0);
  const units = valid.reduce((n, o) => n + o.items.reduce((m, i) => m + i.qty, 0), 0);
  return {
    valid, sales, collected, units,
    orders: valid.length,
    aov: valid.length ? Math.round(sales / valid.length) : 0,
    cancelled: rows.length - valid.length,
    all: rows.length,
  };
}

function Delta({ now, before }: { now: number; before: number }) {
  const p = pct(now, before);
  if (p === null) return <span className="text-xs text-clay">new</span>;
  const up = p >= 0;
  return <span className={`text-xs font-semibold ${up ? "text-green-700" : "text-red-700"}`}>{up ? "▲" : "▼"} {Math.abs(p)}% vs before</span>;
}

function Card({ label, value, now, before, note }: { label: string; value: string; now?: number; before?: number; note?: string }) {
  return (
    <div className="border-2 border-ink p-4">
      <p className="label">{label}</p>
      <p className="mt-1 font-display text-2xl tabular-nums sm:text-3xl">{value}</p>
      <p className="mt-1 min-h-[1rem]">
        {now !== undefined && before !== undefined ? <Delta now={now} before={before} /> : <span className="text-xs text-clay">{note}</span>}
      </p>
    </div>
  );
}

export default async function Analytics({ searchParams }: { searchParams: { range?: string } }) {
  await requireAdmin();
  const cur = RANGES.find((r) => r[0] === searchParams.range) ?? RANGES[2];
  const days = cur[2];

  const todayStart = startOfPkDay(new Date());
  const start = new Date(todayStart.getTime() - (days - 1) * 86400000);
  const prevStart = new Date(start.getTime() - days * 86400000);

  const [rowsAll, products, newCount] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: prevStart } },
      select: {
        createdAt: true, status: true, paymentStatus: true, paymentMethod: true, total: true, city: true, receiptUrl: true,
        items: { select: { name: true, qty: true, price: true } },
      },
      orderBy: { createdAt: "asc" },
      take: 20000,
    }),
    prisma.product.findMany({ where: { active: true }, select: { id: true, name: true, stock: true, inStock: true } }),
    prisma.order.count({ where: { status: "NEW" } }),
  ]);

  const rows = rowsAll.filter((o) => o.createdAt >= start);
  const prev = rowsAll.filter((o) => o.createdAt < start);
  const S = summarize(rows);
  const P = summarize(prev);

  // sales per day (or per month for a year view)
  const monthly = days > 92;
  const buckets = new Map<string, { sales: number; orders: number }>();
  for (let i = 0; i < days; i++) {
    const k = dayKey(new Date(start.getTime() + i * 86400000));
    const key = monthly ? k.slice(0, 7) : k;
    if (!buckets.has(key)) buckets.set(key, { sales: 0, orders: 0 });
  }
  for (const o of S.valid) {
    const k = dayKey(o.createdAt);
    const b = buckets.get(monthly ? k.slice(0, 7) : k);
    if (b) { b.sales += o.total; b.orders += 1; }
  }
  const series = [...buckets.entries()];
  const max = Math.max(1, ...series.map(([, b]) => b.sales));

  // top products
  const byProduct = new Map<string, { units: number; revenue: number }>();
  for (const o of S.valid) for (const i of o.items) {
    const e = byProduct.get(i.name) ?? { units: 0, revenue: 0 };
    e.units += i.qty; e.revenue += i.qty * i.price;
    byProduct.set(i.name, e);
  }
  const topProducts = [...byProduct.entries()].sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 8);

  const byMethod = new Map<string, { n: number; amt: number }>();
  for (const o of S.valid) {
    const e = byMethod.get(o.paymentMethod) ?? { n: 0, amt: 0 };
    e.n += 1; e.amt += o.total; byMethod.set(o.paymentMethod, e);
  }

  const byCity = new Map<string, { n: number; amt: number }>();
  for (const o of S.valid) {
    const c = o.city.trim().replace(/\s+/g, " ").toLowerCase();
    const label = c.charAt(0).toUpperCase() + c.slice(1);
    const e = byCity.get(label) ?? { n: 0, amt: 0 };
    e.n += 1; e.amt += o.total; byCity.set(label, e);
  }
  const topCities = [...byCity.entries()].sort((a, b) => b[1].amt - a[1].amt).slice(0, 8);

  const status = ORDER_STATUSES.map((s) => [s, rows.filter((o) => o.status === s).length] as const);
  const receiptsToCheck = rowsAll.filter(
    (o) => o.paymentMethod !== "COD" && o.paymentStatus === "PENDING" && o.receiptUrl && o.status !== "CANCELLED"
  ).length;
  const lowStock = products.filter((p) => p.inStock && p.stock > 0 && p.stock <= 5);
  const outStock = products.filter((p) => !p.inStock || p.stock === 0);
  const toCollect = S.sales - S.collected;
  const cancelRate = S.all ? Math.round((S.cancelled / S.all) * 100) : 0;

  const W = 720, H = 220, PADL = 8, PADB = 22;
  const bw = (W - PADL) / series.length;
  const every = Math.ceil(series.length / 8);

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Analytics</h1>
          <p className="mt-1 text-sm text-clay">
            {dayKey(start)} to {dayKey(todayStart)} (Pakistan time). Cancelled orders are not counted in sales.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map(([k, label]) => (
            <Link
              key={k}
              href={adminHref(`/analytics?range=${k}`)}
              className={`px-3 py-1.5 text-sm font-semibold ${cur[0] === k ? "bg-ink text-paper" : "border-2 border-ink"}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Card label="Sales" value={money(S.sales)} now={S.sales} before={P.sales} />
        <Card label="Orders" value={String(S.orders)} now={S.orders} before={P.orders} />
        <Card label="Average order" value={money(S.aov)} now={S.aov} before={P.aov} />
        <Card label="Bottles sold" value={String(S.units)} now={S.units} before={P.units} />
        <Card label="Money received" value={money(S.collected)} note="Paid by wallet, or COD delivered" />
        <Card label="Still to collect" value={money(toCollect)} note={`Cancelled: ${S.cancelled} (${cancelRate}%)`} />
      </div>

      <section className="mt-10">
        <h2 className="label">Sales {monthly ? "per month" : "per day"}</h2>
        <div className="mt-3 overflow-x-auto border-2 border-ink p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[480px]" role="img" aria-label="Sales chart">
            {[0.25, 0.5, 0.75, 1].map((f) => (
              <line key={f} x1={PADL} x2={W} y1={(H - PADB) * (1 - f)} y2={(H - PADB) * (1 - f)} stroke="currentColor" strokeOpacity="0.12" />
            ))}
            {series.map(([k, b], i) => {
              const h = Math.round(((H - PADB - 6) * b.sales) / max);
              return (
                <g key={k}>
                  <rect x={PADL + i * bw + bw * 0.12} y={H - PADB - h} width={Math.max(1, bw * 0.76)} height={h} fill="#B8893B">
                    <title>{`${k}: ${money(b.sales)} · ${b.orders} order${b.orders === 1 ? "" : "s"}`}</title>
                  </rect>
                  {i % every === 0 && (
                    <text x={PADL + i * bw + bw / 2} y={H - 6} fontSize="10" textAnchor="middle" fill="currentColor" fillOpacity="0.6">
                      {monthly ? k.slice(2) : k.slice(5)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="mt-1 text-xs text-clay">Highest {monthly ? "month" : "day"}: {money(max === 1 && S.sales === 0 ? 0 : max)}. Hover or tap a bar for details.</p>
        </div>
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="label">Best sellers</h2>
          {topProducts.length === 0 ? <p className="mt-3 text-sm text-clay">No sales in this period.</p> : (
            <ul className="mt-3 divide-y divide-ink/15 border-2 border-ink px-4">
              {topProducts.map(([name, e]) => (
                <li key={name} className="flex justify-between gap-3 py-3 text-sm">
                  <span>{name} <span className="text-xs uppercase tracking-widest text-clay">× {e.units}</span></span>
                  <span className="tabular-nums">{money(e.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="label">Needs attention</h2>
          <ul className="mt-3 divide-y divide-ink/15 border-2 border-ink px-4 text-sm">
            <li className="flex justify-between py-3">
              <Link href={adminHref("/orders?status=NEW")} className="underline underline-offset-4">New orders to confirm</Link>
              <b className="tabular-nums">{newCount}</b>
            </li>
            <li className="flex justify-between py-3">
              <Link href={adminHref("/orders")} className="underline underline-offset-4">Receipts waiting for approval</Link>
              <b className="tabular-nums">{receiptsToCheck}</b>
            </li>
            <li className="flex justify-between gap-3 py-3">
              <span>Low stock (5 or less){lowStock.length > 0 && <span className="block text-xs text-clay">{lowStock.map((p) => `${p.name} (${p.stock})`).join(", ")}</span>}</span>
              <b className="tabular-nums">{lowStock.length}</b>
            </li>
            <li className="flex justify-between gap-3 py-3">
              <span>Out of stock{outStock.length > 0 && <span className="block text-xs text-clay">{outStock.map((p) => p.name).join(", ")}</span>}</span>
              <b className="tabular-nums">{outStock.length}</b>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="label">Payment method</h2>
          {byMethod.size === 0 ? <p className="mt-3 text-sm text-clay">No orders in this period.</p> : (
            <ul className="mt-3 divide-y divide-ink/15 border-2 border-ink px-4">
              {[...byMethod.entries()].sort((a, b) => b[1].amt - a[1].amt).map(([m, e]) => (
                <li key={m} className="py-3 text-sm">
                  <div className="flex justify-between"><span>{methodLabel(m)} <span className="text-xs text-clay">({e.n})</span></span><span className="tabular-nums">{money(e.amt)}</span></div>
                  <div className="mt-2 h-1.5 bg-ink/10"><div className="h-full bg-amber" style={{ width: `${S.sales ? Math.round((e.amt / S.sales) * 100) : 0}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="label">Order status</h2>
          <ul className="mt-3 divide-y divide-ink/15 border-2 border-ink px-4">
            {status.map(([s, n]) => (
              <li key={s} className="flex justify-between py-3 text-sm"><span>{s}</span><b className="tabular-nums">{n}</b></li>
            ))}
          </ul>
        </section>

        <section className="md:col-span-2">
          <h2 className="label">Top cities</h2>
          {topCities.length === 0 ? <p className="mt-3 text-sm text-clay">No orders in this period.</p> : (
            <ul className="mt-3 grid divide-y divide-ink/15 border-2 border-ink px-4 sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0">
              {topCities.map(([c, e]) => (
                <li key={c} className="flex justify-between border-ink/15 py-3 text-sm sm:border-b">
                  <span>{c} <span className="text-xs text-clay">({e.n})</span></span><span className="tabular-nums">{money(e.amt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-10 text-xs text-clay">
        Website visitors are not counted here. For visitors, pages and traffic sources, turn on Vercel Web Analytics in your project.
      </p>
    </div>
  );
}
