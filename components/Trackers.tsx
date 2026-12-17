import Script from "next/script";

// Loads Meta / TikTok / Google pixels when their IDs are saved in the admin (Site text > Ads & tracking).
// IDs are checked against a strict pattern first, so nothing odd can be injected into the page.
const ok = (v: string, re: RegExp) => (re.test(v.trim()) ? v.trim() : "");

export default function Trackers({ s }: { s: Record<string, string> }) {
  const meta = ok(s["track.meta"] || "", /^\d{5,20}$/);
  const tiktok = ok(s["track.tiktok"] || "", /^[A-Za-z0-9]{8,32}$/);
  const ga4 = ok(s["track.ga4"] || "", /^G-[A-Z0-9]{4,20}$/);
  const gads = ok(s["track.gads"] || "", /^AW-\d{6,15}$/);
  const label = ok(s["track.gads.label"] || "", /^[\w-]{4,40}$/);
  const gtagId = ga4 || gads;

  return (
    <>
      {meta && (
        <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${meta}');fbq('track','PageView');`}</Script>
      )}
      {tiktok && (
        <Script id="tiktok-pixel" strategy="afterInteractive">{`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=r+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${tiktok}');ttq.page()}(window,document,'ttq');`}</Script>
      )}
      {gtagId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} strategy="afterInteractive" />
          <Script id="gtag-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());${ga4 ? `gtag('config','${ga4}');` : ""}${gads ? `gtag('config','${gads}');` : ""}${gads && label ? `window.__qvAds='${gads}/${label}';` : ""}`}</Script>
        </>
      )}
    </>
  );
}
