"use client";

import { Link } from "@/i18n/navigation";

type CrumbHref = "/" | "/services" | "/about" | "/reviews" | "/faq" | "/contact" | "/services/ai-search-custom-ai-studio";

export function PageBreadcrumbs({
  items
}: {
  items: { label: string; href?: CrumbHref }[];
}) {
  return (
    <nav className="sp-crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`}>
              {item.href && !last ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                <span aria-current={last ? "page" : undefined}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
