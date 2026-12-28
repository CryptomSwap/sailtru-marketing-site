"use client";

import { useInView } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import { parseAccentText, stripAccentMarkers } from "./accent-text";

type Props = {
  text: string;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
  dir?: "ltr" | "rtl";
  accentClassName?: string;
};

/** Keep words intact for shaping and wrapping. A feathered mask travels
 * across each word, with a small overlap between successive words. */
export function RevealHeading({
  text, as: Tag = "h2", accentClassName = "hs-title-accent", ...props
}: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.2 });
  const label = stripAccentMarkers(text);
  const pace = Math.min(26, 740 / label.length);
  const words = [];
  let cursor = 0;
  for (const { text: run, accent } of parseAccentText(text)) {
    for (const token of run.split(/(\s+)/)) {
      const start = cursor;
      cursor += token.length;
      if (!token.trim()) {
        words.push(token);
        continue;
      }
      const timing = {
        "--word-start": `${Math.round(start * pace)}ms`,
        "--word-time": `${Math.round(token.length * pace) + 150}ms`,
      } as CSSProperties;
      words.push(
        <span key={start} className={accent ? `hs-word ${accentClassName}` : "hs-word"} style={timing}>
          {token}
        </span>
      );
    }
  }

  return (
    <Tag {...props} ref={ref} aria-label={label} data-heading-visible={visible}>
      {words}
    </Tag>
  );
}
