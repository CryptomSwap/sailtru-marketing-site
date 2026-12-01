"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { WorkspaceShell } from "./workspace-shell";
import "./sailtru-workspace.css";

type StudioTab = "video" | "plan" | "brief";

export function StudioWorkspace({ playing }: { playing: boolean }) {
  const he = useLocale() === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);
  const [tab, setTab] = useState<StudioTab>("video");
  const [beat, setBeat] = useState(0);
  const [postIndex, setPostIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [approvedAd, setApprovedAd] = useState(false);
  const [scheduledPosts, setScheduledPosts] = useState<Record<number, boolean>>({ 0: false, 1: false, 2: false });
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (!playing && !el.paused) {
      el.pause();
      setVideoPlaying(false);
    }
  }, [playing]);

  function toggleVideo() {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setVideoPlaying(true)).catch(() => setVideoPlaying(false));
    } else {
      el.pause();
      setVideoPlaying(false);
    }
  }

  const beats = he
    ? [
        {
          time: "0–2 שנ׳",
          title: "פתיחת חזית בשעת דמדומים",
          channel: "פתיח",
          status: "נבחר",
          reason: "שני מתחרים פותחים בתוכניות קומה טכניות. פתיחה באור החם מבדלת את Northline בשנייה הראשונה.",
          source: "מחקר מתחרים · 2 מתוך 3 ללא פתיח אדריכלי",
          next: "לשמור את הכותרת בתחתית כדי לא להסתיר את הזיגוג.",
        },
        {
          time: "2–6 שנ׳",
          title: "זיגוג מערבי וחלל אירוח פתוח",
          channel: "הוכחה",
          status: "מאומת",
          reason: "פוסטים עם אור טבעי ב־@northline קיבלו פי 2.4 שמירות לעומת הדמיות פנים רגילות.",
          source: "עמוד האינסטגרם @northline · 90 ימים אחרונים",
          next: "להוסיף מעבר איטי אל חלל הפנים המואר.",
        },
        {
          time: "6–8 שנ׳",
          title: "הזמנה לסיור פרטי בסטודיו",
          channel: "הנעה",
          status: "מוכן",
          reason: "עמוד ההשקה מציע סיור אישי — סיום תואם למסר העמוד מעלה שיעור פניות.",
          source: "סריקת האתר · northline.studio/spring",
          next: "לקשר ישירות לטופס תיאום הסיור.",
        },
      ]
    : [
        {
          time: "0–2s",
          title: "Dusk exterior opening shot",
          channel: "Hook",
          status: "Selected",
          reason: "Two local competitors open with flat floor plans. Leading with warm twilight architecture separates Northline in frame one.",
          source: "Competitor scan · 2 of 3 rivals open with CAD views",
          next: "Keep headline anchored low so the glazing stays clear.",
        },
        {
          time: "2–6s",
          title: "West-facing glass & interior depth",
          channel: "Proof",
          status: "Verified",
          reason: "Posts showcasing natural evening light on @northline earned 2.4x more saves than standard interior stills.",
          source: "Social profile @northline · Last 90 days",
          next: "Hold slow push-in on the lit living space.",
        },
        {
          time: "6–8s",
          title: "Private studio tour invitation",
          channel: "CTA",
          status: "Ready",
          reason: "Your spring landing page leads with private tours. Matching the ad close to the page promise lifts enquiries.",
          source: "Website scan · northline.studio/spring",
          next: "Link directly to the spring tour booking form.",
        },
      ];

  const posts = he
    ? [
        {
          day: "שני",
          time: "18:30",
          format: "Instagram · קרוסלה",
          title: "חדר לפני ואחרי שעת דמדומים",
          goal: "לבנות זיהוי דרך השינוי באור הטבעי",
          caption: "איך זיגוג מערבי משנה את תחושת החלל בשעה האחרונה של היום. החליקו לסיור מלא בפרויקט Northline.",
          channel: "Instagram",
          image: "/videos/tours/studio-house.webp",
        },
        {
          day: "רביעי",
          time: "10:00",
          format: "LinkedIn · הערת פרויקט",
          title: "למה החזית פונה מערבה",
          goal: "להסביר את ההחלטה האדריכלית מאחורי הפרויקט",
          caption: "החלטת התכנון שקבעה את אור הערב, אוורור הבית ואת המעבר בין פנים לחוץ.",
          channel: "LinkedIn",
          image: "/videos/tours/northline-poster.webp",
        },
        {
          day: "שישי",
          time: "16:00",
          format: "Instagram · Reel",
          title: "הליכה בתוך Northline בשקיעה",
          goal: "להפוך תשומת לב לביקורי פרופיל ופניות",
          caption: "8 שניות של שקט ואור אחרון. תאמו סיור פרטי בקישור שבפרופיל.",
          channel: "Instagram",
          image: "/videos/tours/studio-house.webp",
        },
      ]
    : [
        {
          day: "Mon",
          time: "18:30",
          format: "Instagram · Carousel",
          title: "A room before and after dusk",
          goal: "Build recognition through the transformation",
          caption: "How west-facing glazing reshapes the living space during the last hour of daylight. Swipe through Northline.",
          channel: "Instagram",
          image: "/videos/tours/studio-house.webp",
        },
        {
          day: "Wed",
          time: "10:00",
          format: "LinkedIn · Project note",
          title: "Why the glazing faces west",
          goal: "Explain the design decision behind the project",
          caption: "The orientation decision that shaped natural cooling, evening light, and the threshold between inside and out.",
          channel: "LinkedIn",
          image: "/videos/tours/northline-poster.webp",
        },
        {
          day: "Fri",
          time: "16:00",
          format: "Instagram · Reel",
          title: "A walk through Northline at sunset",
          goal: "Turn attention into profile visits and enquiries",
          caption: "Eight seconds of quiet architectural light. Book a private spring studio tour via the link in bio.",
          channel: "Instagram",
          image: "/videos/tours/studio-house.webp",
        },
      ];

  const briefSources = he
    ? [
        {
          title: "סריקת האתר",
          meta: "northline.studio",
          summary: "זוהו שפה אדריכלית רגועה, דגש על אור טבעי והצעת סיור פרטי בעמוד ההשקה.",
          icon: "M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-7.5 8h15M10 2.2c2.2 2.2 3.2 5 3.2 7.8s-1 5.6-3.2 7.8c-2.2-2.2-3.2-5-3.2-7.8S7.8 4.4 10 2.2Z",
        },
        {
          title: "העמודים החברתיים",
          meta: "@northline",
          summary: "תוכן דמדומים וחשיפות חלל משיגים פי 2.4 שמירות לעומת תמונות פרטים קרובות.",
          icon: "M4 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm6 1.5A2.5 2.5 0 1 0 10 12.5 2.5 2.5 0 0 0 10 7.5Z",
        },
        {
          title: "מחקר מתחרים",
          meta: "3 מתחרים נסרקו",
          summary: "מתחרים מדברים על מפרטים טכניים ולוחות זמנים — הפער הפנוי הוא חוויית החלל המוגמר.",
          icon: "M3 15l4-4 3 3 7-8M13 6h4v4",
        },
      ]
    : [
        {
          title: "Website scan",
          meta: "northline.studio",
          summary: "Extracted calm architectural tone, natural-light positioning, and the private spring tour offer.",
          icon: "M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-7.5 8h15M10 2.2c2.2 2.2 3.2 5 3.2 7.8s-1 5.6-3.2 7.8c-2.2-2.2-3.2-5-3.2-7.8S7.8 4.4 10 2.2Z",
        },
        {
          title: "Social profiles",
          meta: "@northline",
          summary: "Twilight reveals and spatial walkthroughs drive 2.4x higher saves than close-up material shots.",
          icon: "M4 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm6 1.5A2.5 2.5 0 1 0 10 12.5 2.5 2.5 0 0 0 10 7.5Z",
        },
        {
          title: "Competitor scan",
          meta: "3 rivals analyzed",
          summary: "Rivals lead with specs and floor plans — leaving emotional finished-space storytelling wide open.",
          icon: "M3 15l4-4 3 3 7-8M13 6h4v4",
        },
      ];

  const activeBeat = beats[beat];
  const activePost = posts[postIndex];

  return (
    <WorkspaceShell
      activeRail="studio"
      moduleLabel={tr("Studio", "סטודיו")}
      title={tr("Campaign agent", "סוכן קמפיינים")}
      ariaLabel={tr("Sample Sailtru Studio workspace", "סביבת סטודיו סיילטרו לדוגמה")}
      statusLabel={tr("Agent active", "הסוכן פעיל")}
    >
      <div className="sw-tools">
        <nav aria-label={tr("Studio outputs", "תוצרי סטודיו")}>
          <button type="button" aria-pressed={tab === "video"} onClick={() => setTab("video")}>
            {tr("Video ad", "מודעת וידאו")}
          </button>
          <button type="button" aria-pressed={tab === "plan"} onClick={() => setTab("plan")}>
            {tr("Social post plan", "תוכנית פוסטים")}
          </button>
          <button type="button" aria-pressed={tab === "brief"} onClick={() => setTab("brief")}>
            {tr("Brand brief", "בריף מותג")}
          </button>
        </nav>
        <span className="sw-chip-btn sw-chip-btn--muted">
          Northline · {tr("Spring launch", "השקת אביב")}
        </span>
      </div>

      <div className="sw-metric">
        <b>{tr("Brand match", "התאמה למותג")}</b>
        <strong>98%</strong>
        <span className="sw-metric__delta">✓ {tr("3 sources synced", "3 מקורות מסונכרנים")}</span>
        <div className="sw-sources-inline" aria-label={tr("Connected sources", "מקורות מחוברים")}>
          <span className="sw-source-tag"><i>✓</i> northline.studio</span>
          <span className="sw-source-tag" dir="ltr"><i>✓</i> @northline</span>
          <span className="sw-source-tag"><i>✓</i> {tr("3 rivals", "3 מתחרים")}</span>
        </div>
      </div>

      {tab === "video" && (
        <>
          <div className="stw-stage" key="video">
            <div className="stw-video-grid">
              <div className="stw-media" onClick={toggleVideo}>
                {playing ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    loop
                    preload="metadata"
                    poster="/videos/tours/northline-poster.webp"
                    src="/videos/tours/northline-ad.mp4"
                    aria-label={tr("Sample video ad preview", "תצוגה מקדימה למודעת וידאו")}
                  />
                ) : (
                  <Image src="/videos/tours/northline-poster.webp" alt="" fill sizes="400px" />
                )}
                <span className="stw-media__badge">Meta · 4:5 · 0:08</span>
                {playing && (
                  <button
                    type="button"
                    className="stw-media__toggle"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVideo();
                    }}
                  >
                    {videoPlaying ? tr("❚❚ Pause", "❚❚ השהיה") : tr("▶ Preview ad", "▶ נגן מודעה")}
                  </button>
                )}
              </div>

              <div className="stw-direction">
                <span className="stw-direction__label">{tr("Agent-selected direction", "כיוון שנבחר על ידי הסוכן")}</span>
                <h3>{tr("Room to breathe.", "מרחב לנשום.")}</h3>
                <p>{tr("Lead with the finished space. Close with an invitation to tour it.", "לפתוח בחלל המוגמר ולסיים בהזמנה לסיור פרטי.")}</p>
                <dl className="stw-specs">
                  <div>
                    <dt>{tr("Format", "פורמט")}</dt>
                    <dd>4:5 · 8s</dd>
                  </div>
                  <div>
                    <dt>{tr("Channel", "ערוץ")}</dt>
                    <dd>Meta</dd>
                  </div>
                  <div>
                    <dt>{tr("Goal", "מטרה")}</dt>
                    <dd>{tr("Tours", "סיורים")}</dd>
                  </div>
                </dl>
                <footer className={`sw-action-bar sw-action-bar--interactive${approvedAd ? " sw-action-bar--approved" : ""}`}>
                  {approvedAd ? (
                    <>
                      <b>✓&#8194;{tr("Approved for Meta", "אושר לפרסום ב־Meta")}</b>
                      <button type="button" className="sw-approve-btn sw-approve-btn--reset" onClick={() => setApprovedAd(false)}>
                        {tr("Edit", "עריכה")}
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{tr("Ready to launch", "מוכן להשקה")}</span>
                      <button type="button" className="sw-approve-btn" onClick={() => setApprovedAd(true)}>
                        {tr("Approve ad", "אישור מודעה")}
                      </button>
                    </>
                  )}
                </footer>
              </div>
            </div>
          </div>

          <section className="sw-evidence">
            <header>
              <strong>{tr("Storyboard & agent reasoning", "מבנה המודעה והנימוק")}</strong>
              <span>{tr("3 beats · 8s", "3 מקטעים · 8 שנ׳")}</span>
            </header>
            <div className="sw-split">
              <div className="sw-list">
                <div className="sw-columns">
                  <b>{tr("Scene beat", "מקטע")}</b>
                  <b>{tr("Timing", "זמן")}</b>
                  <b>{tr("Role", "תפקיד")}</b>
                </div>
                {beats.map((item, i) => (
                  <button key={item.title} type="button" className="sw-row" aria-pressed={beat === i} onClick={() => setBeat(i)}>
                    <b>{item.title}</b>
                    <span>{item.time}</span>
                    <small className="sw-badge sw-badge--info">{item.channel}</small>
                  </button>
                ))}
              </div>
              <article className="sw-proof" key={beat}>
                <span className="sw-proof__eyebrow">
                  ◎&#8194;{tr("Why the agent chose this", "למה הסוכן בחר בכך")}&#8194;·&#8194;{activeBeat.time}
                </span>
                <blockquote>{activeBeat.title}</blockquote>
                <p className="sw-proof__desc">{activeBeat.reason}</p>
                <div className="sw-source">{activeBeat.source}</div>
                <footer className="sw-action-bar">
                  <b>✦&#8194;{tr("Creative note", "הערת קריאייטיב")}</b>
                  <span>{activeBeat.next}</span>
                </footer>
              </article>
            </div>
          </section>
        </>
      )}

      {tab === "plan" && (
        <>
          <div className="stw-stage" key="plan-cards">
            <div className="stw-week-grid">
              {posts.map((post, i) => (
                <button
                  key={post.day}
                  type="button"
                  className="stw-week-card"
                  aria-pressed={postIndex === i}
                  onClick={() => setPostIndex(i)}
                >
                  <div className="stw-week-card__media">
                    <Image src={post.image} alt="" fill sizes="220px" />
                  </div>
                  <div className="stw-week-card__meta">
                    <b>{post.day} · {post.time}</b>
                    <span>{post.channel}</span>
                  </div>
                  <strong>{post.title}</strong>
                </button>
              ))}
            </div>
          </div>

          <section className="sw-evidence" key="plan">
            <header>
              <strong>{tr("This week's social plan", "תוכנית הפוסטים השבועית")}</strong>
              <span>{tr("Instagram & LinkedIn · 3 posts", "אינסטגרם ולינקדאין · 3 פוסטים")}</span>
              <em>{tr("Ready for review", "מוכן לאישור")}</em>
            </header>
            <div className="sw-split">
              <div className="sw-list">
                <div className="sw-columns">
                  <b>{tr("Post", "פוסט")}</b>
                  <b>{tr("Day", "יום")}</b>
                  <b>{tr("Status", "מצב")}</b>
                </div>
                {posts.map((post, i) => (
                  <button key={post.day} type="button" className="sw-row" aria-pressed={postIndex === i} onClick={() => setPostIndex(i)}>
                    <b>{post.title}</b>
                    <span>{post.day}</span>
                    <small className={`sw-badge ${scheduledPosts[i] ? "sw-badge--ok" : "sw-badge--info"}`}>
                      {scheduledPosts[i] ? tr("✓ Scheduled", "✓ תוזמן") : tr("Ready", "מוכן")}
                    </small>
                  </button>
                ))}
              </div>
              <article className="sw-proof" key={postIndex}>
                <span className="sw-proof__eyebrow">
                  ◎&#8194;{activePost.format}&#8194;·&#8194;{activePost.day}
                </span>
                <div className="stw-post-preview">
                  <div className="stw-post-thumb-wrap">
                    <Image src={activePost.image} alt="" fill sizes="140px" />
                  </div>
                  <div>
                    <h4>{activePost.title}</h4>
                    <p>{activePost.caption}</p>
                  </div>
                </div>
                <div className="sw-source">
                  {tr("Campaign goal", "יעד הקמפיין")}: <u>{activePost.goal}</u>
                </div>
                <footer className={`sw-action-bar sw-action-bar--interactive${scheduledPosts[postIndex] ? " sw-action-bar--approved" : ""}`}>
                  {scheduledPosts[postIndex] ? (
                    <>
                      <b>✓&#8194;{tr(`Scheduled on ${activePost.channel}`, `תוזמן ל־${activePost.channel}`)}</b>
                      <button
                        type="button"
                        className="sw-approve-btn sw-approve-btn--reset"
                        onClick={() => setScheduledPosts((prev) => ({ ...prev, [postIndex]: false }))}
                      >
                        {tr("Unschedule", "ביטול")}
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{tr("Matches your spring video ad", "תואם למודעת הווידאו")}</span>
                      <button
                        type="button"
                        className="sw-approve-btn"
                        onClick={() => setScheduledPosts((prev) => ({ ...prev, [postIndex]: true }))}
                      >
                        {tr("Schedule post", "תזמון פוסט")}
                      </button>
                    </>
                  )}
                </footer>
              </article>
            </div>
          </section>
        </>
      )}

      {tab === "brief" && (
        <>
          <div className="stw-stage" key="brief">
            <div className="stw-brief-grid">
              {briefSources.map((src) => (
                <article className="stw-brief-card" key={src.title}>
                  <div className="stw-brief-card__head">
                    <span className="stw-brief-card__icon" aria-hidden="true">
                      <svg viewBox="0 0 20 20">
                        <path d={src.icon} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <small className="sw-badge sw-badge--ok">✓ {tr("Synced", "סונכרן")}</small>
                  </div>
                  <strong>{src.title}</strong>
                  <small dir="ltr">{src.meta}</small>
                  <p>{src.summary}</p>
                </article>
              ))}
            </div>
          </div>

          <section className="sw-evidence">
            <header>
              <strong>{tr("Campaign strategy extracted", "אסטרטגיית הקמפיין שחולצה")}</strong>
              <span>{tr("4 agent steps completed", "4 שלבים הושלמו")}</span>
            </header>
            <div className="sw-split">
              <div className="sw-list">
                <div className="sw-columns">
                  <b>{tr("Research step", "שלב מחקר")}</b>
                  <b>{tr("Output", "תוצר")}</b>
                  <b>{tr("Status", "מצב")}</b>
                </div>
                {[
                  [tr("Learn brand & offer", "למידת המותג וההצעה"), tr("Tone guide", "מדריך טון")],
                  [tr("Find content gaps", "איתור פערי תוכן"), tr("3 gaps", "3 פערים")],
                  [tr("Build creative assets", "יצירת נכסי קמפיין"), tr("1 ad + 3 posts", "מודעה + 3 פוסטים")],
                ].map(([label, out]) => (
                  <div className="sw-row" key={label}>
                    <b>{label}</b>
                    <span>{out}</span>
                    <small className="sw-badge sw-badge--ok">✓ {tr("Done", "הושלם")}</small>
                  </div>
                ))}
              </div>
              <article className="sw-proof">
                <span className="sw-proof__eyebrow">◎&#8194;{tr("Core positioning angle", "זווית המיצוב המרכזית")}</span>
                <blockquote>{tr("Own evening light and finished space — not floor plans.", "להוביל באור הטבעי ובחלל המוגמר — לא בתוכניות קומה.")}</blockquote>
                <footer className="sw-action-bar">
                  <b>✦&#8194;{tr("Next step", "הצעד הבא")}</b>
                  <span>{tr("Review the 8s Meta video ad and approve this week's 3 posts.", "אשרו את מודעת הווידאו ל־Meta ותזמנו את 3 הפוסטים.")}</span>
                </footer>
              </article>
            </div>
          </section>
        </>
      )}
    </WorkspaceShell>
  );
}
