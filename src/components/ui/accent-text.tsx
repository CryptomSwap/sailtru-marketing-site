import { Fragment } from "react";

type AccentSegment = {
  text: string;
  accent: boolean;
};

/** Splits a string containing optional `[[highlighted]]` markers into plain and accented runs. */
export function parseAccentText(input: string): AccentSegment[] {
  const segments: AccentSegment[] = [];
  const regex = /\[\[([\s\S]+?)\]\]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index), accent: false });
    }
    if (match[1]) {
      segments.push({ text: match[1], accent: true });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), accent: false });
  }

  return segments;
}

/** Strips `[[...]]` markers and collapses newlines for plain-text aria labels or metadata. */
export function stripAccentMarkers(input: string): string {
  return input.replace(/\[\[([\s\S]+?)\]\]/g, "$1").replace(/\s*\n\s*/g, " ");
}

/**
 * Renders a headline where only the focal `[[...]]` words receive accent styling.
 * Supports explicit `\n` line breaks for controlled hero rhythm.
 */
export function AccentText({
  text,
  accentClassName,
  as = "em",
}: {
  text: string;
  accentClassName?: string;
  as?: "em" | "span";
}) {
  const lines = text.split("\n");
  const Tag = as;

  return (
    <>
      {lines.map((line, lineIndex) => {
        const segments = parseAccentText(line);
        return (
          <Fragment key={lineIndex}>
            {lineIndex > 0 ? <br /> : null}
            {segments.map((seg, segIndex) =>
              seg.accent ? (
                <Tag key={segIndex} className={accentClassName}>
                  {seg.text}
                </Tag>
              ) : (
                <Fragment key={segIndex}>{seg.text}</Fragment>
              )
            )}
          </Fragment>
        );
      })}
    </>
  );
}
