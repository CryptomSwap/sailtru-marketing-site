import "./site-brand.css";

type SiteBrandLockupProps = {
  className?: string;
  /** White wordmark for cobalt / dark plates; ink wordmark on ivory paper (harbor). */
  tone?: "onDark" | "onLight";
  priority?: boolean;
  render?: "next" | "native";
};

/**
 * Sail mark + Sailtru wordmark, one row. Native img so CSS size wins
 * (Next/Image kept the 512×512 intrinsic box and stacked the type).
 */
export function SiteBrandLockup({
  className,
  tone = "onDark",
  priority = false
}: SiteBrandLockupProps) {
  const wordSrc =
    tone === "onDark" ? "/images/sailtru-wordmark-text.png" : "/images/sailtru-wordmark-text-ink.png";
  const rootClass = ["site-brand", className].filter(Boolean).join(" ");

  return (
    <span className={rootClass}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="site-brand__mark"
        src="/images/sailtrue-mark.png"
        alt=""
        width={512}
        height={512}
        aria-hidden="true"
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="site-brand__word"
        src={wordSrc}
        alt=""
        width={845}
        height={262}
        aria-hidden="true"
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
    </span>
  );
}