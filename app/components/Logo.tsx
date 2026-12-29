import Image from "next/image";

/** Use the supplied complete logo consistently across public and admin pages. */
export function Logo({ className = "", iconSize = 36, wordmark = true }: { className?: string; iconSize?: number; wordmark?: boolean }) {
  return <span className={`inline-flex shrink-0 items-center gap-2 ${className}`}><span className="versevio-brand-icon"><Image src="/versevio-icon.png" alt="" width={iconSize} height={iconSize} priority className="shrink-0 object-contain"/><Image src="/christmas-cap.svg" alt="" aria-hidden="true" width={80} height={56} unoptimized className="versevio-christmas-cap"/>{['newyear','advent','lent','easter','pentecost'].map(season=><Image key={season} src={`/seasons/${season}.svg`} alt="" aria-hidden="true" width={100} height={100} unoptimized className={`season-ornament season-ornament-${season}`}/>)}<span className="versevio-season-year" aria-hidden="true"/></span>{wordmark&&<span className="brand-wordmark text-xl font-bold tracking-tight">verse<span className="brand-accent">VIO</span></span>}</span>;
}

/**
 * Airis IT Consult's wordmark uses dark text, so it needs a light
 * surface behind it. Wrapped in a small rounded
 * badge — the standard "powered by" partner-logo treatment.
 */
export function AirisBadge({
  className = "",
  height = 22,
  label = "Powered by",
}: {
  className?: string;
  height?: number;
  label?: string | null;
}) {
  // Source aspect ratio: 441x388.
  const width = height * (441 / 388);
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {label && (
        <span className="text-xs uppercase tracking-wider text-slate-500">
          {label}
        </span>
      )}
      <span className="partner-logo inline-flex items-center rounded-lg px-2 py-1">
        <Image
          src="/airis-logo.png"
          alt="Airis IT Consult"
          width={width}
          height={height}
        />
      </span>
    </span>
  );
}
