import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { getSettings } from "@/lib/settings";
import { saveIntegrations } from "../../actions";

export const dynamic = "force-dynamic";

type Field = { key: string; label: string; ph: string };
type Card = { title: string; on: boolean; help: string; fields: Field[] };

export default async function Integrations({ searchParams }: { searchParams: { saved?: string; bad?: string } }) {
  await requireAdmin();
  const [s, devices] = await Promise.all([getSettings(), prisma.pushSub.count()]);
  const bad = (searchParams.bad || "").split(",").filter(Boolean);
  const v = (k: string) => s[k]?.trim() || "";

  const cards: Card[] = [
    { title: "JazzCash", on: !!v("pay.jazzcash.number"), help: "Customers see this number at checkout and upload a receipt. Empty number = JazzCash is hidden.", fields: [
      { key: "pay.jazzcash.number", label: "JazzCash number", ph: "03XX XXXXXXX" }, { key: "pay.jazzcash.name", label: "Account name", ph: "Name on the account" }] },
    { title: "Easypaisa", on: !!v("pay.easypaisa.number"), help: "Same as JazzCash. Empty number = Easypaisa is hidden.", fields: [
      { key: "pay.easypaisa.number", label: "Easypaisa number", ph: "03XX XXXXXXX" }, { key: "pay.easypaisa.name", label: "Account name", ph: "Name on the account" }] },
    { title: "WhatsApp button", on: !!v("contact.whatsapp"), help: "Country code first, digits only, for example 923001234567.", fields: [
      { key: "contact.whatsapp", label: "WhatsApp number", ph: "923001234567" }] },
    { title: "Instagram + Facebook ads (Meta Pixel)", on: !!v("track.meta"), help: "Meta Events Manager > Data sources > your Pixel. Copy the numeric Pixel ID. This one pixel serves both Instagram and Facebook ads.", fields: [
      { key: "track.meta", label: "Pixel ID", ph: "1234567890123456" }] },
    { title: "TikTok ads (TikTok Pixel)", on: !!v("track.tiktok"), help: "TikTok Ads Manager > Assets > Events > Web events. Copy the Pixel ID.", fields: [
      { key: "track.tiktok", label: "Pixel ID", ph: "C1ABCDEFGHIJKLMNOP" }] },
    { title: "Google Analytics 4", on: !!v("track.ga4"), help: "Google Analytics > Admin > Data streams > your web stream. Copy the Measurement ID (starts with G-).", fields: [
      { key: "track.ga4", label: "Measurement ID", ph: "G-XXXXXXXXXX" }] },
    { title: "Google Ads", on: !!v("track.gads"), help: "Google Ads > Goals > Conversions > create a Purchase conversion > Google tag. Copy the ID (AW-...) and the label after the slash.", fields: [
      { key: "track.gads", label: "Google Ads ID", ph: "AW-123456789" }, { key: "track.gads.label", label: "Purchase conversion label", ph: "abcDEFghiJKL" }] },
  ];

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl">Integrations</h1>
      <p className="mt-2 text-sm text-clay">Payments, WhatsApp, ad pixels and alerts in one place. Paste an ID, press Save, and it is live within a minute.</p>
      {searchParams.saved === "1" && <p role="status" className="mt-5 border-l-4 border-green-700 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">Saved.</p>}
      {bad.length > 0 && <p role="alert" className="mt-5 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">These did not look right and were not saved: {bad.join(", ")}. Check the format shown in the box.</p>}

      <form action={saveIntegrations} className="mt-8 space-y-6">
        {cards.map((c) => (
          <section key={c.title} className="border-2 border-ink p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">{c.title}</h2>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${c.on ? "bg-green-100 text-green-800" : "bg-ink/10 text-clay"}`}>{c.on ? "Connected" : "Not connected"}</span>
            </div>
            <p className="mt-1 text-xs text-clay">{c.help}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {c.fields.map((f) => (
                <div key={f.key}>
                  <label className="label" htmlFor={f.key}>{f.label}</label>
                  <input id={f.key} name={f.key} defaultValue={v(f.key)} placeholder={f.ph} autoComplete="off" className="field" />
                </div>
              ))}
            </div>
          </section>
        ))}
        <section className="border-2 border-ink p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Order alerts on phone / computer</h2>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${devices > 0 ? "bg-green-100 text-green-800" : "bg-ink/10 text-clay"}`}>{devices > 0 ? `${devices} device${devices === 1 ? "" : "s"}` : "No device yet"}</span>
          </div>
          <p className="mt-1 text-xs text-clay">Open the Notifications page on the phone or computer you want alerts on and press Turn on alerts.</p>
        </section>
        <button className="btn">Save</button>
      </form>
      <p className="mt-8 text-xs text-clay">Courier booking (PostEx, Leopards, TCS) is not connected yet. Use Orders &gt; Print slips or Download CSV until then.</p>
    </div>
  );
}
