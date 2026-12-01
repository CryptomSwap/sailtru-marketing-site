"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useLocale } from "next-intl";
import { ChevronDownIcon } from "./workspace-icons";

const railGlyphs = [
  { id: "home", d: "M2.5 9.5 10 3l7.5 6.5M5 8.5v7.8h3.6v-4.6h2.8v4.6H15V8.5" },
  { id: "analysis", d: "M3.5 16v-5h2.8v5zM8.6 16V4.2h2.8V16zM13.7 16V8.2h2.8V16z" },
  { id: "search", d: "m14 14 3.5 3.5M14.8 9.2a5.6 5.6 0 1 1-11.2 0 5.6 5.6 0 0 1 11.2 0Z" },
  { id: "answers", d: "M3.2 4.5h13.6v9.2H8.4L4 16.8v-3.1H3.2V4.5Z" },
  { id: "solutions", d: "m2.5 7 7.5-3.8L17.5 7 10 10.8 2.5 7ZM2.5 10.7 10 14.5l7.5-3.8M2.5 14.3 10 18l7.5-3.7" },
  { id: "studio", d: "M10 2.5v2.6m0 9.8v2.6M2.5 10h2.6m9.8 0h2.6M4.7 4.7l1.8 1.8m7 7 1.8 1.8M4.7 15.3l1.8-1.8m7-7 1.8-1.8M13.8 10a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0Z" },
] as const;

type WorkspaceShellProps = {
  activeRail: "analysis" | "solutions" | "studio";
  moduleLabel: string;
  title: string;
  ariaLabel: string;
  statusLabel?: string;
  headerActions?: ReactNode;
  children: ReactNode;
};

export function WorkspaceShell({
  activeRail,
  moduleLabel,
  title,
  ariaLabel,
  statusLabel,
  headerActions,
  children,
}: WorkspaceShellProps) {
  const he = useLocale() === "he";
  const workspaceName = he ? "סטודיו Northline" : "Northline Studio";
  const sample = he ? "סביבת דוגמה" : "Demo";

  return (
    <section className="sw-shell" dir={he ? "rtl" : "ltr"} aria-label={ariaLabel} data-module={activeRail}>
      <aside className="sw-rail" aria-hidden="true">
        <div className="sw-rail__brand">
          <Image src="/images/sailtrue-mark.svg" alt="" width={22} height={22} />
        </div>
        <div className="sw-rail__divider" />
        <div className="sw-rail__nav">
          {railGlyphs.map((glyph) => (
            <i
              key={glyph.id}
              className={glyph.id === activeRail ? "sw-rail__item sw-rail__item--active" : "sw-rail__item"}
            >
              <svg viewBox="0 0 20 20">
                <path
                  d={glyph.d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </i>
          ))}
        </div>
        <div className="sw-rail__foot">
          <span className="sw-rail__bell">
            <svg viewBox="0 0 20 20">
              <path
                d="M15 13.5H5c.8-1 1.4-2.2 1.4-4.2a3.6 3.6 0 1 1 7.2 0c0 2 .6 3.2 1.4 4.2ZM8.6 15.8a1.6 1.6 0 0 0 2.8 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <b />
          </span>
          <span className="sw-rail__avatar">
            NL
            <b />
          </span>
        </div>
      </aside>

      <div className="sw-body">
        <header className="sw-top">
          <div className="sw-top__left">
            <span className="sw-org-switcher">
              <b className="sw-org-monogram">N</b>
              <span>{workspaceName}</span>
              <ChevronDownIcon className="sw-ico-xs" />
            </span>
            <span className="sw-top__slash" aria-hidden="true">/</span>
            <span className="sw-top__module">{moduleLabel}</span>
          </div>

          <div className="sw-top__meta">
            {statusLabel && (
              <span className="sw-status-pill">
                <i aria-hidden="true" />
                {statusLabel}
              </span>
            )}
            <span className="sw-demo-tag">{sample}</span>
          </div>
        </header>

        <div className="sw-canvas">
          <div className="sw-page-head">
            <h2 className="sw-title">{title}</h2>
            {headerActions && <div className="sw-page-head__actions">{headerActions}</div>}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
