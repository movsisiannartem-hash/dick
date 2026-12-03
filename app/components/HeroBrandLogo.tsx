/* eslint-disable @next/next/no-img-element -- keep the supplied vector asset intact. */
export function HeroBrandLogo({ className = "hero-logo" }: { className?: string }) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return <img className={className} src={`${basePath}/ego-wordmark.svg`} alt="EGO" draggable={false} />;
}
