"use client";

import Image from "next/image";

type IconProps = {
  className?: string;
};

export function CheckIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SparkleIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4 8 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 6.25 8 9.75l3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M5 3.6 12.6 8 5 12.4V3.6Z" fill="currentColor" />
    </svg>
  );
}

export function PauseIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="4" y="3.5" width="2.8" height="9" rx="0.8" fill="currentColor" />
      <rect x="9.2" y="3.5" width="2.8" height="9" rx="0.8" fill="currentColor" />
    </svg>
  );
}

export function LinkIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6.8 9.2 9.2 6.8M5.2 7.5 4 8.7a2.5 2.5 0 0 0 3.5 3.5l1.2-1.2M10.8 8.5l1.2-1.2a2.5 2.5 0 0 0-3.5-3.5L7.3 5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AlertIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 2.4 14 13H2L8 2.4Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M8 6.2v3.1M8 11.2h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function TrendUpIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 11.2 6.2 7.5l2.6 2.5 4.7-5M10 5h3.5v3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchNodeIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7.2" cy="7.2" r="4.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="m10.7 10.7 2.8 2.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function SlidersNodeIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 4.5h10M3 8h10M3 11.5h10" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <circle cx="5.5" cy="4.5" r="1.4" fill="white" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10.5" cy="8" r="1.4" fill="white" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="7" cy="11.5" r="1.4" fill="white" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function SendNodeIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M13.5 2.5 7.4 8.6M13.5 2.5 9.6 13.5 7.4 8.6 2.5 6.4l11-3.9Z" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2.2" y="2.2" width="11.6" height="11.6" rx="3.4" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="8" cy="8" r="2.7" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="11.4" cy="4.6" r="0.75" fill="currentColor" />
    </svg>
  );
}

export function LinkedInIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" rx="2.6" stroke="currentColor" strokeWidth="1.45" />
      <path d="M5.2 7v4M5.2 4.8v.1M7.8 11V7m0 1.4c0-1 .7-1.5 1.6-1.5 1 0 1.5.6 1.5 1.7V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export type BrandKey = "chatgpt" | "google" | "perplexity" | "claude" | "hubspot";

const brandPaths: Record<BrandKey, string> = {
  chatgpt: "/images/providers/chatgpt.svg",
  google: "/images/brands/google-color.svg",
  perplexity: "/images/brands/perplexity-color.svg",
  claude: "/images/brands/claude-color.svg",
  hubspot: "/images/brands/hubspot-color.svg",
};

export function BrandMark({ name, size = 14 }: { name: BrandKey; size?: number }) {
  return (
    <span className="sw-brand-mark" style={{ width: size, height: size }} aria-hidden="true">
      <Image src={brandPaths[name]} alt="" width={size} height={size} />
    </span>
  );
}
