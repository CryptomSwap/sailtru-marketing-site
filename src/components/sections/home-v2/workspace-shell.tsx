"use client";

import type { ReactNode } from "react";
import { useLocale } from "next-intl";

const railGlyphs = [
  { id: "home", d: "M2 10 10 3l8 7 M5 9v8h4v-5h3v5h4V9" },
  { id: "analysis", d: "M3 16v-5h3v5z M9 16V4h3v12z M15 16V8h3v8z" },
  { id: "search", d: "M14 14l4 4 M15 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0" },
  { id: "answers", d: "M3 4h14v10H8l-5 4z" },
  { id: "solutions", d: "m2 7 8-4 8 4-8 4z M2 11l8 4 8-4 M2 15l8 4 8-4" },
  { id: "studio", d: "M10 2v3m0 10v3M2 10h3m10 0h3M4 4l2 2m8 8 2 2M4 16l2-2m8-8 2-2 M15 10a5 5 0 1 1-10 0 5 5 0 1 1 10 0" },
] as const;

type WorkspaceShellProps = {
  activeRail: "analysis" | "solutions" | "studio";
  moduleLabel: string;
  title: string;
  ariaLabel: string;
  statusLabel?: string;
  children: ReactNode;
};

export function WorkspaceShell({
  activeRail,
  moduleLabel,
  title,
  ariaLabel,
  statusLabel,
  children,
}: WorkspaceShellProps) {
  const he = useLocale() === "he";
  const company = he ? "החברה שלכם" : "Your company";
  const sample = he ? "סביבת דוגמה" : "Sample workspace";

  return (
    <section className="sw-shell" dir={he ? "rtl" : "ltr"} aria-label={ariaLabel} data-module={activeRail}>
      <aside className="sw-rail" aria-hidden="true">
        <svg className="sw-rail__mark" viewBox="0 0 30 30">
          <path fill="white" d="M2 23 20 2v21z" />
          <path fill="#46dfb3" d="m16 25 12-15v15z" />
        </svg>
        {railGlyphs.map((glyph) => (
          <i key={glyph.id} className={glyph.id === activeRail ? "sw-rail__item sw-rail__item--active" : "sw-rail__item"}>
            <svg viewBox="0 0 20 20">
              <path d={glyph.d} fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </i>
        ))}
        <span className="sw-rail__avatar">●</span>
      </aside>

      <div className="sw-body">
        <header className="sw-top">
          <strong>{company}</strong>
          <div className="sw-top__meta">
            {statusLabel && (
              <span className="sw-status-pill">
                <i aria-hidden="true" />
                {statusLabel}
              </span>
            )}
            <span className="sw-top__sample">{sample}</span>
          </div>
        </header>

        <div className="sw-inner">
          <div className="sw-crumb">
            <b>Sailtru</b>
            <span aria-hidden="true">·</span>
            <span>{moduleLabel}</span>
          </div>
          <h2 className="sw-title">{title}</h2>
          {children}
        </div>
      </div>
    </section>
  );
}
