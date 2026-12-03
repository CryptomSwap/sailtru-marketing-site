"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "next-intl";
import { EASE_SILK, SPRING_INDICATOR } from "@/components/ui/motion-primitives";
import { WorkspaceShell } from "./workspace-shell";
import {
  CheckIcon,
  InstagramIcon,
  LinkIcon,
  LinkedInIcon,
  PauseIcon,
  PlayIcon,
  SparkleIcon,
} from "./workspace-icons";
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
          time: "00:00–00:02",
          title: "פתיחת חזית בשעת דמדומים",
          channel: "פתיח",
          reason: "שני מתחרים פותחים בתוכניות קומה טכניות. פתיחה באור החם מבדלת את Northline בשנייה הראשונה.",
          source: "מחקר מתחרים · 2 מתוך 3 ללא פתיח אדריכלי",
          next: "לשמור את הכותרת בתחתית כדי לא להסתיר את הזיגוג.",
        },
        {
          time: "00:02–00:06",
          title: "זיגוג מערבי וחלל אירוח פתוח",
          channel: "הוכחה",
          reason: "פוסטים עם אור טבעי ב־@northline קיבלו פי 2.4 שמירות לעומת הדמיות פנים רגילות.",
          source: "עמוד האינסטגרם @northline · 90 ימים אחרונים",
          next: "להוסיף מעבר איטי אל חלל הפנים המואר.",
        },
        {
          time: "00:06–00:08",
          title: "הזמנה לסיור פרטי בסטודיו",
          channel: "הנעה",
          reason: "עמוד ההשקה מציע סיור אישי — סיום תואם למסר העמוד מעלה שיעור פניות.",
          source: "סריקת האתר · northline.studio/spring",
          next: "לקשר ישירות לטופס תיאום הסיור.",
        },
      ]
    : [
        {
          time: "00:00–00:02",
          title: "Dusk exterior opening shot",
          channel: "Hook",
          reason: "Two local competitors open with flat floor plans. Leading with warm twilight architecture separates Northline in frame one.",
          source: "Competitor scan · 2 of 3 rivals open with CAD views",
          next: "Keep headline anchored low so the glazing stays clear.",
        },
        {
          time: "00:02–00:06",
          title: "West-facing glass & interior depth",
          channel: "Proof",
          reason: "Posts showcasing natural evening light on @northline earned 2.4x more saves than standard interior stills.",
          source: "Social profile @northline · Last 90 days",
          next: "Hold slow push-in on the lit living space.",
        },
        {
          time: "00:06–00:08",
          title: "Private studio tour invitation",
          channel: "CTA",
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
          channel: "Instagram" as const,
          image: "/videos/tours/studio-house.webp",
        },
        {
          day: "רביעי",
          time: "10:00",
          format: "LinkedIn · הערת פרויקט",
          title: "למה החזית פונה מערבה",
          goal: "להסביר את ההחלטה האדריכלית מאחורי הפרויקט",
          caption: "החלטת התכנון שקבעה את אור הערב, אוורור הבית ואת המעבר בין פנים לחוץ.",
          channel: "LinkedIn" as const,
          image: "/videos/tours/northline-poster.webp",
        },
        {
          day: "שישי",
          time: "16:00",
          format: "Instagram · Reel",
          title: "הליכה בתוך Northline בשקיעה",
          goal: "להפוך תשומת לב לביקורי פרופיל ופניות",
          caption: "8 שניות של שקט ואור אחרון. תאמו סיור פרטי בקישור שבפרופיל.",
          channel: "Instagram" as const,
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
          channel: "Instagram" as const,
          image: "/videos/tours/studio-house.webp",
        },
        {
          day: "Wed",
          time: "10:00",
          format: "LinkedIn · Project note",
          title: "Why the glazing faces west",
          goal: "Explain the design decision behind the project",
          caption: "The orientation decision that shaped natural cooling, evening light, and the threshold between inside and out.",
          channel: "LinkedIn" as const,
          image: "/videos/tours/northline-poster.webp",
        },
        {
          day: "Fri",
          time: "16:00",
          format: "Instagram · Reel",
          title: "A walk through Northline at sunset",
          goal: "Turn attention into profile visits and enquiries",
          caption: "Eight seconds of quiet architectural light. Book a private spring studio tour via the link in bio.",
          channel: "Instagram" as const,
          image: "/videos/tours/studio-house.webp",
        },
      ];

  const briefSources = he
    ? [
        {
          title: "סריקת AEO ואתר",
          meta: "northline.studio",
          summary: "זוהו שפה אדריכלית רגועה, דגש על אור טבעי והצעת סיור פרטי בעמוד ההשקה.",
          icon: "M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-7.5 8h15M10 2.2c2.2 2.2 3.2 5 3.2 7.8s-1 5.6-3.2 7.8c-2.2-2.2-3.2-5-3.2-7.8S7.8 4.4 10 2.2Z",
          swatches: ["#14181f", "#c8a878", "#f4efe6"],
        },
        {
          title: "הערוצים החברתיים",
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
          title: "AEO & site scan",
          meta: "northline.studio",
          summary: "Extracted calm architectural tone, natural-light positioning, and the private spring tour offer.",
          icon: "M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-7.5 8h15M10 2.2c2.2 2.2 3.2 5 3.2 7.8s-1 5.6-3.2 7.8c-2.2-2.2-3.2-5-3.2-7.8S7.8 4.4 10 2.2Z",
          swatches: ["#14181f", "#c8a878", "#f4efe6"],
        },
        {
          title: "Social channels",
          meta: "@northline",
          summary: "Twilight reveals and spatial walkthroughs drive 2.4x higher saves than close-up material shots.",
          icon: "M4 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Zm6 1.5A2.5 2.5 0 1 0 10 12.5 2.5 2.5 0 0 0 10 7.5Z",
        },
        {
          title: "Competitor benchmark",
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
      moduleLabel="SailTru Studio"
      title={tr("Campaign agent", "סוכן קמפיינים")}
      ariaLabel={tr("Sample SailTru Studio workspace", "סביבת SailTru Studio לדוגמה")}
      statusLabel={tr("Agent active", "הסוכן פעיל")}
      headerActions={
        <span className="sw-chip-btn sw-chip-btn--static">
          Northline · {tr("Spring launch", "השקת אביב")}
        </span>
      }
    >
      <div className="sw-tools">
        <nav aria-label={tr("Studio outputs", "תוצרי Studio")}>
          {(
            [
              ["video", tr("Video ad", "מודעת וידאו")],
              ["plan", tr("Social content", "תוכן לרשתות")],
              ["brief", tr("Brand context", "קונטקסט מותג")],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
              {label}
              {tab === id ? (
                <motion.span
                  layoutId="stu-tab-indicator"
                  className="sw-tools__tab-indicator"
                  transition={SPRING_INDICATOR}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          ))}
        </nav>
        <div className="sw-tools__right stw-sources-strip" aria-label={tr("Connected sources", "מקורות מחוברים")}>
          <span className="stw-source-pill">
            <CheckIcon className="sw-ico-xs" />
            northline.studio
          </span>
          <span className="stw-source-pill" dir="ltr">
            <CheckIcon className="sw-ico-xs" />
            @northline
          </span>
          <span className="stw-source-pill">
            <CheckIcon className="sw-ico-xs" />
            {tr("3 rivals", "3 מתחרים")}
          </span>
        </div>
      </div>

      {tab === "video" && (
        <>
          <div className="sw-card" key="video">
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
                {playing && (
                  <button
                    type="button"
                    className="stw-media__toggle"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVideo();
                    }}
                  >
                    {videoPlaying ? <PauseIcon className="sw-ico-xs" /> : <PlayIcon className="sw-ico-xs" />}
                    {videoPlaying ? tr("Pause", "השהיה") : tr("Preview ad", "נגן מודעה")}
                  </button>
                )}
                <span className="stw-media__badge">Meta · 4:5 · 0:08</span>
                <div className="stw-timeline" aria-hidden="true">
                  {beats.map((item, i) => (
                    <span key={item.time} data-active={beat === i ? "true" : undefined} />
                  ))}
                </div>
              </div>

              <div className="stw-direction">
                <div className="stw-direction__top">
                  <span className="stw-direction__label">{tr("Agent direction", "כיוון הסוכן")}</span>
                  <span className="sw-delta-pill">98% {tr("match", "התאמה")}</span>
                </div>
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
                      <span className="sw-action-bar__tag">
                        <CheckIcon className="sw-ico-xs" />
                        {tr("Approved for Meta", "אושר ל־Meta")}
                      </span>
                      <button type="button" className="sw-approve-btn sw-approve-btn--reset" onClick={() => setApprovedAd(false)}>
                        {tr("Edit", "עריכה")}
                      </button>
                    </>
                  ) : (
                    <>
                      <span>{tr("Staged for review", "מוכן לאישור")}</span>
                      <button type="button" className="sw-approve-btn" onClick={() => setApprovedAd(true)}>
                        <CheckIcon className="sw-ico-xs" />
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
              <span className="sw-evidence__pill">{tr("3 beats · 8s", "3 מקטעים · 8 שנ׳")}</span>
            </header>
            <div className="sw-split">
              <div className="sw-list">
                <div className="sw-columns">
                  <b>{tr("Scene beat", "מקטע")}</b>
                  <b>{tr("Timecode", "זמן")}</b>
                  <b>{tr("Role", "תפקיד")}</b>
                </div>
                {beats.map((item, i) => (
                  <button key={item.title} type="button" className="sw-row" aria-pressed={beat === i} onClick={() => setBeat(i)}>
                    <span className="sw-row__title">{item.title}</span>
                    <span className="sw-row__meta">{item.time}</span>
                    <small className="sw-badge sw-badge--info">{item.channel}</small>
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  className="sw-proof"
                  key={beat}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.24, ease: EASE_SILK }}
                >
                  <span className="sw-proof__eyebrow">
                    <SparkleIcon className="sw-ico-xs" />
                    {tr("Why the agent chose this", "למה הסוכן בחר בכך")} · {activeBeat.time}
                  </span>
                  <blockquote>{activeBeat.title}</blockquote>
                  <p className="sw-proof__desc">{activeBeat.reason}</p>
                  <div className="sw-source">
                    <LinkIcon className="sw-ico-xs" />
                    <span>{activeBeat.source}</span>
                  </div>
                  <footer className="sw-action-bar">
                    <span className="sw-action-bar__tag">
                      <SparkleIcon className="sw-ico-xs" />
                      {tr("Creative note", "הערת קריאייטיב")}
                    </span>
                    <span className="sw-action-bar__text">{activeBeat.next}</span>
                  </footer>
                </motion.article>
              </AnimatePresence>
            </div>
          </section>
        </>
      )}

      {tab === "plan" && (
        <>
          <div className="sw-card" key="plan-cards">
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
                    <b>
                      {post.day} · {post.time}
                    </b>
                    <span className="stw-week-card__chan">
                      {post.channel === "Instagram" ? <InstagramIcon className="sw-ico-xs" /> : <LinkedInIcon className="sw-ico-xs" />}
                      {post.channel}
                    </span>
                  </div>
                  <strong>{post.title}</strong>
                </button>
              ))}
            </div>
            <footer className="sw-card-foot">
              <span>
                {tr("Cadence", "קצב פרסום")}: <b>{tr("Mon · Wed · Fri", "שני · רביעי · שישי")}</b>
              </span>
              <span>
                {tr("Channels", "ערוצים")}: <b>Instagram · LinkedIn</b>
              </span>
              <span>
                {tr("Campaign sync", "סנכרון קמפיין")}: <b>{tr("Matched to video ad", "תואם למודעת הווידאו")}</b>
              </span>
            </footer>
          </div>

          <section className="sw-evidence" key="plan">
            <header>
              <strong>{tr("This week's social plan", "תוכנית הפוסטים השבועית")}</strong>
              <span className="sw-evidence__pill">{tr("3 posts", "3 פוסטים")}</span>
              <span className="sw-evidence__right">{tr("Ready for review", "מוכן לאישור")}</span>
            </header>
            <div className="sw-split">
              <div className="sw-list">
                <div className="sw-columns">
                  <b>{tr("Post", "פוסט")}</b>
                  <b>{tr("Channel", "ערוץ")}</b>
                  <b>{tr("Status", "מצב")}</b>
                </div>
                {posts.map((post, i) => (
                  <button key={post.day} type="button" className="sw-row" aria-pressed={postIndex === i} onClick={() => setPostIndex(i)}>
                    <span className="sw-row__title">{post.title}</span>
                    <span className="sw-row__meta">
                      {post.channel === "Instagram" ? <InstagramIcon className="sw-ico-xs" /> : <LinkedInIcon className="sw-ico-xs" />}
                      {post.day}
                    </span>
                    <small className={`sw-badge ${scheduledPosts[i] ? "sw-badge--ok" : "sw-badge--info"}`}>
                      {scheduledPosts[i] ? tr("Scheduled", "תוזמן") : tr("Ready", "מוכן")}
                    </small>
                  </button>
                ))}
              </div>
              <article className="sw-proof" key={postIndex}>
                <span className="sw-proof__eyebrow">
                  {activePost.channel === "Instagram" ? <InstagramIcon className="sw-ico-xs" /> : <LinkedInIcon className="sw-ico-xs" />}
                  {activePost.format} · {activePost.day} {activePost.time}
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
                  <SparkleIcon className="sw-ico-xs" />
                  <span>{tr("Goal", "יעד")}:</span>
                  <u>{activePost.goal}</u>
                </div>
                <footer className={`sw-action-bar sw-action-bar--interactive${scheduledPosts[postIndex] ? " sw-action-bar--approved" : ""}`}>
                  {scheduledPosts[postIndex] ? (
                    <>
                      <span className="sw-action-bar__tag">
                        <CheckIcon className="sw-ico-xs" />
                        {tr(`Scheduled on ${activePost.channel}`, `תוזמן ל־${activePost.channel}`)}
                      </span>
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
                        <CheckIcon className="sw-ico-xs" />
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
          <div className="sw-card" key="brief">
            <div className="stw-brief-grid">
              {briefSources.map((src) => (
                <article className="stw-brief-card" key={src.title}>
                  <div className="stw-brief-card__head">
                    <span className="stw-brief-card__icon" aria-hidden="true">
                      <svg viewBox="0 0 20 20">
                        <path d={src.icon} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <small className="sw-badge sw-badge--ok">{tr("Synced", "סונכרן")}</small>
                  </div>
                  <strong>{src.title}</strong>
                  <small dir="ltr">{src.meta}</small>
                  <p>{src.summary}</p>
                  {src.swatches && (
                    <div className="stw-swatches" aria-hidden="true">
                      {src.swatches.map((hex) => (
                        <i key={hex} style={{ background: hex }} />
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          <section className="sw-evidence">
            <header>
              <strong>{tr("Campaign strategy extracted", "אסטרטגיית הקמפיין שחולצה")}</strong>
              <span className="sw-evidence__pill">{tr("4 agent steps", "4 שלבים")}</span>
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
                    <span className="sw-row__title">{label}</span>
                    <span className="sw-row__meta">{out}</span>
                    <small className="sw-badge sw-badge--ok">{tr("Done", "הושלם")}</small>
                  </div>
                ))}
              </div>
              <article className="sw-proof">
                <span className="sw-proof__eyebrow">
                  <SparkleIcon className="sw-ico-xs" />
                  {tr("Campaign angle", "כיוון הקמפיין")}
                </span>
                <blockquote>{tr("Lead with warm evening light and real rooms instead of floor plans.", "לפתוח באור הערב הטבעי ובחללים המוגמרים במקום בתוכניות קומה.")}</blockquote>
                <footer className="sw-action-bar">
                  <span className="sw-action-bar__tag">
                    <SparkleIcon className="sw-ico-xs" />
                    {tr("Next step", "הצעד הבא")}
                  </span>
                  <span className="sw-action-bar__text">
                    {tr("Review the 8s Meta video ad and approve this week's 3 posts.", "אשרו את מודעת הווידאו ל־Meta ותזמנו את 3 הפוסטים.")}
                  </span>
                </footer>
              </article>
            </div>
          </section>
        </>
      )}
    </WorkspaceShell>
  );
}
