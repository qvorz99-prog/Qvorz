// The big animated tick shown right after an order is placed. Pure CSS, no JavaScript.
const PIECES = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2;
  const d = 95 + ((i * 37) % 75);
  return {
    x: Math.round(Math.cos(a) * d),
    y: Math.round(Math.sin(a) * d),
    r: (i * 53) % 360,
    delay: 500 + (i % 6) * 45,
    w: 6 + (i % 3) * 3,
    h: 10 + (i % 2) * 6,
    tone: i % 3 === 0 ? "bg-ink" : i % 3 === 1 ? "bg-amber" : "bg-clay",
  };
});

export default function PlacedHero({ name, orderNo }: { name: string; orderNo: number }) {
  return (
    <div className="print:hidden">
      <div className="relative mx-auto grid h-48 w-48 place-items-center" aria-hidden>
        <span className="absolute h-28 w-28 animate-ping2 rounded-full bg-ink/20" style={{ animationDelay: "0.5s" }} />
        {PIECES.map((p, i) => (
          <span
            key={i}
            className={`absolute left-1/2 top-1/2 animate-confetti rounded-[2px] ${p.tone}`}
            style={{
              width: p.w,
              height: p.h,
              animationDelay: `${p.delay}ms`,
              ["--x" as string]: `${p.x}px`,
              ["--y" as string]: `${p.y}px`,
              ["--r" as string]: `${p.r}deg`,
            }}
          />
        ))}
        <div className="grid h-28 w-28 animate-popIn place-items-center rounded-full bg-forest text-paper shadow-xl">
          <svg viewBox="0 0 52 52" className="h-14 w-14" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 27l8 8 16-17" strokeDasharray="40" className="animate-draw" style={{ ["--len" as string]: "40", animationDelay: "0.45s" }} />
          </svg>
        </div>
      </div>
      <div className="text-center">
        <h1 className="animate-rise text-3xl font-semibold tracking-tight md:text-4xl" style={{ animationDelay: "0.7s" }}>
          Order placed, {name}!
        </h1>
        <p className="mt-2 animate-rise text-sm text-clay" style={{ animationDelay: "0.85s" }}>
          Order #{orderNo}. Your receipt is below. Keep it as proof of your order.
        </p>
      </div>
    </div>
  );
}
