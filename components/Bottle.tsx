// Drawn bottle used when a product has no photo yet.
const OILS = ["#525252", "#737373", "#404040", "#8A8A8A"];

export default function Bottle({ index = 0, className = "" }: { index?: number; className?: string }) {
  const oil = OILS[index % OILS.length];
  return (
    <svg viewBox="0 0 120 220" className={className} role="img" aria-label="Hair oil bottle">
      <rect x="48" y="6" width="24" height="26" rx="3" className="fill-ink" />
      <path
        d="M44 32h32v14c0 8 18 18 18 40v104a10 10 0 0 1-10 10H36a10 10 0 0 1-10-10V86c0-22 18-32 18-40Z"
        fill="none"
        className="stroke-ink"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M30 118h60v76a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6Z" fill={oil} />
      <path d="M30 118c10-6 20 6 30 0s20 6 30 0" fill="none" className="stroke-paper" strokeOpacity=".5" strokeWidth="2" />
      <path d="M60 140c-7 9-10 14-10 19a10 10 0 0 0 20 0c0-5-3-10-10-19Z" className="fill-paper" fillOpacity=".85" />
    </svg>
  );
}
