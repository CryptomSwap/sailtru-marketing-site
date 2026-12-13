"use client";

type FaqItem = { q: string; a: string };

export function FaqBlock({
  title,
  items,
  headingId
}: {
  title: string;
  items: FaqItem[];
  headingId?: string;
}) {
  return (
    <section className="sp-section" aria-labelledby={headingId ?? "faq-heading"}>
      <div className="sp-shell sp-shell--narrow">
        <h2 id={headingId ?? "faq-heading"} className="sp-heading">
          {title}
        </h2>
        <div className="sp-faq">
          {items.map((item) => (
            <details key={item.q} className="sp-faq__item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
