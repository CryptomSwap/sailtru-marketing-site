"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

type BrandItem = {
  id: string;
  label: string;
  src: string;
  tone: "color" | "light";
};

const BRANDS: BrandItem[] = [
  { id: "chatgpt", label: "ChatGPT", src: "/images/brands/openai-white.svg", tone: "light" },
  { id: "claude", label: "Claude", src: "/images/brands/claude-color.svg", tone: "color" },
  { id: "google", label: "Google", src: "/images/brands/google-color.svg", tone: "color" },
  { id: "perplexity", label: "Perplexity", src: "/images/brands/perplexity-color.svg", tone: "color" }
];

const HOLD_MS = 2200;

type RotatingBrandSlotProps = {
  className?: string;
};

/** Keep every logo in the same grid slot so rotations never resize the line. */
export function RotatingBrandSlot({ className = "" }: RotatingBrandSlotProps) {
  const t = useTranslations("hero.mobile.credibility");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    const sync = () => {
      window.clearInterval(timer);
      if (motion.matches || document.hidden) return;
      timer = window.setInterval(() => setActive((i) => (i + 1) % BRANDS.length), HOLD_MS);
    };
    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const aria = t("aria", {
    brands: BRANDS.map((b) => b.label).join(", ")
  });

  return (
    <p className={`rotating-brand ${className}`.trim()}>
      <span className="sr-only">{aria}</span>
      <span aria-hidden className="rotating-brand__stem">{t("stem")}</span>
      <span className="rotating-brand__slot" aria-hidden>
        {BRANDS.map((brand, index) => (
          <span
            key={brand.id}
            className="rotating-brand__item"
            data-active={index === active ? "" : undefined}
          >
            <Image
              src={brand.src}
              alt=""
              width={16}
              height={16}
              className={`rotating-brand__mark rotating-brand__mark--${brand.tone}`}
              draggable={false}
              unoptimized
            />
            <span className="rotating-brand__name">{brand.label}</span>
          </span>
        ))}
      </span>
    </p>
  );
}
