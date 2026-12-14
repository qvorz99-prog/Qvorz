// Drawn bottle used when a product has no photo yet.
const TONES = [
  { oil: "#B86E1B", glass: "#14110F" },
  { oil: "#5C6B2F", glass: "#14110F" },
  { oil: "#7A2E22", glass: "#14110F" },
  { oil: "#8A4F0F", glass: "#14110F" },
];

export default function Bottle({ index = 0, className = "" }: { index?: number; className?: string }) {
  const t = TONES[index % TONES.length];
  return (
    <svg viewBox="0 0 120 220" className={className} role="img" aria-label="Hair oil bottle">
      <rect x="48" y="6" width="24" height="26" rx="3" fill={t.glass} />
      <path
        d="M44 32h32v14c0 8 18 18 18 40v104a10 10 0 0 1-10 10H36a10 10 0 0 1-10-10V86c0-22 18-32 18-40Z"
        fill="none"
        stroke={t.glass}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M30 118h60v76a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6Z" fill={t.oil} />
      <path d="M30 118c10-6 20 6 30 0s20 6 30 0" fill="none" stroke="#F3EDE2" strokeOpacity=".5" strokeWidth="2" />
      <path d="M60 140c-7 9-10 14-10 19a10 10 0 0 0 20 0c0-5-3-10-10-19Z" fill="#F3EDE2" fillOpacity=".85" />
    </svg>
  );
}
