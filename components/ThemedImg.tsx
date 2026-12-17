// Shows one image in the light theme and another in the dark theme.
export default function ThemedImg({ light, dark, alt, className = "" }: { light: string; dark: string; alt: string; className?: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={light} alt={alt} className={`${className} dark:hidden`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={dark} alt="" aria-hidden className={`${className} hidden dark:block`} />
    </>
  );
}
