"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "next-intl";
import { EASE_SILK, SPRING_INDICATOR } from "@/components/ui/motion-primitives";
import { WorkspaceShell } from "./workspace-shell";
import {
  AlertIcon,
  BrandMark,
  CheckIcon,
  PauseIcon,
  PlayIcon,
  SearchNodeIcon,
  SendNodeIcon,
  SlidersNodeIcon,
} from "./workspace-icons";
import "./sailtru-workspace.css";

type WorkflowKey = "sales" | "support" | "watch";

type AgentNode = {
  name: string;
  role: string;
  reads: string;
  writes: string;
  duration: string;
  tool: string;
  status: "done" | "flagged" | "ready";
};

type WorkflowSpec = {
  key: WorkflowKey;
  tab: string;
  source: string;
  destination: string;
  useHubspotLogo?: boolean;
  confidence: string;
  sourcesLabel: string;
  avgTime: string;
  runTitle: string;
  monogram: string;
  draftTitle: string;
  draftSub: string;
  draftBody: string;
  fieldOneLabel: string;
  fieldOneValue: string;
  fieldTwoLabel: string;
  fieldTwoValue: string;
  fieldTwoFlagged?: boolean;
  approveLabel: string;
  approvedLabel: string;
  agents: [AgentNode, AgentNode, AgentNode];
};

function getWorkflows(he: boolean): Record<WorkflowKey, WorkflowSpec> {
  if (he) {
    return {
      sales: {
        key: "sales",
        tab: "סינון לידים",
        source: "טופס באתר",
        destination: "HubSpot",
        useHubspotLogo: true,
        confidence: "94%",
        sourcesLabel: "6 מקורות נבדקו",
        avgTime: "42 שנ׳ · אישור אנושי",
        runTitle: "הרצה חיה · Northwind Logistics",
        monogram: "NW",
        draftTitle: "Northwind · הזדמנות מתאימה",
        draftSub: "טיוטת עסקה ב־HubSpot",
        draftBody: "מעבר משרד ל־40 עובדים במרץ. התאמה גבוהה — כדאי לבקש תוכנית קומה ותקציב לפני הכנת הצעה.",
        fieldOneLabel: "היקף ותזמון",
        fieldOneValue: "40 עובדים · מרץ",
        fieldTwoLabel: "פרט חסר לטיפול",
        fieldTwoValue: "טווח תקציב חסר",
        fieldTwoFlagged: true,
        approveLabel: "אישור וסנכרון",
        approvedLabel: "סונכרן ל־HubSpot",
        agents: [
          {
            name: "סוכן מחקר",
            role: "מזהה את החברה, גודל הצוות והמשרד הנוכחי.",
            reads: "טופס + אתר",
            writes: "סיכום חברה",
            duration: "1.4 שנ׳",
            tool: "Web + Form",
            status: "done",
          },
          {
            name: "סוכן סינון",
            role: "מדרג התאמה לפי כללי המכירות ומסמן תקציב חסר.",
            reads: "כללי מכירות",
            writes: "ציון 94%",
            duration: "0.9 שנ׳",
            tool: "Rules",
            status: "flagged",
          },
          {
            name: "סוכן מסירה",
            role: "מכין טיוטת עסקה ושאלת המשך לבעל העסקה.",
            reads: "פנייה מסוננת",
            writes: "טיוטת HubSpot",
            duration: "ממתין",
            tool: "HubSpot",
            status: "ready",
          },
        ],
      },
      support: {
        key: "support",
        tab: "תמיכת לקוחות",
        source: "תיבת תמיכה",
        destination: "Zendesk",
        confidence: "96%",
        sourcesLabel: "4 מסמכים צוטטו",
        avgTime: "18 שנ׳ · אישור נציג",
        runTitle: "פנייה #4821 · SLA ומשלוח",
        monogram: "SL",
        draftTitle: "תשובה מבוססת מקורות מוכנה",
        draftSub: "טיוטת מענה ב־Zendesk",
        draftBody: "נוסחה תשובה ממדיניות השירות המאושרת. סעיף האספקה החריג סומן לאישור נציג לפני שליחה.",
        fieldOneLabel: "מסמכים שצוטטו",
        fieldOneValue: "מדיניות SLA + v4",
        fieldTwoLabel: "סומן לבדיקה",
        fieldTwoValue: "מועד משלוח חריג",
        fieldTwoFlagged: true,
        approveLabel: "אישור ושליחה",
        approvedLabel: "נשלח דרך Zendesk",
        agents: [
          {
            name: "סוכן סיווג",
            role: "מזהה לקוח, דחיפות וכוונת הבקשה מהמייל.",
            reads: "תיבת תמיכה",
            writes: "תגית דחיפות",
            duration: "0.6 שנ׳",
            tool: "Inbox",
            status: "done",
          },
          {
            name: "סוכן ידע",
            role: "שולף סעיפים מאושרים ממסמכי המוצר ופתרונות עבר.",
            reads: "מאגר ידע",
            writes: "4 ציטוטים",
            duration: "1.1 שנ׳",
            tool: "Docs",
            status: "done",
          },
          {
            name: "סוכן הסלמה",
            role: "מנסח מענה ומדגיש אי־ודאות לאישור אנושי.",
            reads: "טיוטה + מקורות",
            writes: "טיוטת Zendesk",
            duration: "ממתין",
            tool: "Zendesk",
            status: "ready",
          },
        ],
      },
      watch: {
        key: "watch",
        tab: "מעקב מתחרים",
        source: "אתרים + AEO",
        destination: "Slack",
        confidence: "91%",
        sourcesLabel: "11 מקורות נבדקו",
        avgTime: "סריקה שבועית · בריף",
        runTitle: "עדכון שוק · שבוע 14",
        monogram: "W14",
        draftTitle: "שלושה שינויים שכדאי להגיב אליהם",
        draftSub: "בריף שבועי ל־Slack",
        draftBody: "מתחרה השיק עמוד משרדים, זכה בשני ציטוטים במנועי תשובות ושינה מיצוב. צורפה תגובה מוצעת לעמוד השירות.",
        fieldOneLabel: "שינוי עיקרי",
        fieldOneValue: "עמוד משרדים · +2 ציטוטים",
        fieldTwoLabel: "המלצה לצוות",
        fieldTwoValue: "עדכון עמוד השוואה",
        fieldTwoFlagged: false,
        approveLabel: "פרסום ב־Slack",
        approvedLabel: "פורסם בערוץ Slack",
        agents: [
          {
            name: "סוכן ניטור",
            role: "עוקב אחרי אתרי מתחרים, קמפיינים ומנועי תשובות.",
            reads: "אתרים + AEO",
            writes: "יומן שינויים",
            duration: "2.1 שנ׳",
            tool: "Monitors",
            status: "done",
          },
          {
            name: "סוכן השוואה",
            role: "מסנן רעש ומבודד שינויי מיצוב ותוכן מהותיים.",
            reads: "שינויי שבוע",
            writes: "3 ממצאים",
            duration: "1.3 שנ׳",
            tool: "Diff",
            status: "flagged",
          },
          {
            name: "סוכן בריף",
            role: "מנסח תגובה מומלצת וסיכום קצר לצוות המנהל.",
            reads: "3 ממצאים",
            writes: "בריף Slack",
            duration: "ממתין",
            tool: "Slack",
            status: "ready",
          },
        ],
      },
    };
  }

  return {
    sales: {
      key: "sales",
      tab: "Lead qualification",
      source: "Website form",
      destination: "HubSpot",
      useHubspotLogo: true,
      confidence: "94%",
      sourcesLabel: "6 sources verified",
      avgTime: "42s avg · Human approval",
      runTitle: "Live run · Northwind Logistics",
      monogram: "NW",
      draftTitle: "Northwind · Qualified opportunity",
      draftSub: "Draft deal ready for HubSpot",
      draftBody: "40-person office move planned for March. Strong fit — ask for the floor plan and budget before preparing the proposal.",
      fieldOneLabel: "Scope & timing",
      fieldOneValue: "40 seats · March move",
      fieldTwoLabel: "Flagged gap",
      fieldTwoValue: "Budget range missing",
      fieldTwoFlagged: true,
      approveLabel: "Approve & sync",
      approvedLabel: "Synced to HubSpot",
      agents: [
        {
          name: "Research agent",
          role: "Matches the inbound lead to the company site, team size, and location.",
          reads: "Form + Site",
          writes: "Company brief",
          duration: "1.4s",
          tool: "Web + Form",
          status: "done",
        },
        {
          name: "Qualification agent",
          role: "Applies your sales rules, scores fit and flags a missing budget.",
          reads: "Sales rules",
          writes: "94% fit score",
          duration: "0.9s",
          tool: "Rules",
          status: "flagged",
        },
        {
          name: "Handoff agent",
          role: "Stages the HubSpot deal record and follow-up for sales review.",
          reads: "Qualified lead",
          writes: "HubSpot draft",
          duration: "Pending",
          tool: "HubSpot",
          status: "ready",
        },
      ],
    },
    support: {
      key: "support",
      tab: "Customer support",
      source: "Support inbox",
      destination: "Zendesk",
      confidence: "96%",
      sourcesLabel: "4 docs cited",
      avgTime: "18s avg · Agent review",
      runTitle: "Ticket #4821 · SLA & delivery",
      monogram: "SL",
      draftTitle: "Source-backed reply ready",
      draftSub: "Draft response for Zendesk",
      draftBody: "Drafted from approved policies and past resolutions. The uncertain delivery detail is highlighted for confirmation.",
      fieldOneLabel: "Cited sources",
      fieldOneValue: "SLA Policy + Guide v4",
      fieldTwoLabel: "Needs confirmation",
      fieldTwoValue: "Custom delivery window",
      fieldTwoFlagged: true,
      approveLabel: "Approve & send",
      approvedLabel: "Sent via Zendesk",
      agents: [
        {
          name: "Triage agent",
          role: "Detects account tier, urgency and the customer's exact intent.",
          reads: "Support inbox",
          writes: "Priority tag",
          duration: "0.6s",
          tool: "Inbox",
          status: "done",
        },
        {
          name: "Knowledge agent",
          role: "Searches approved company context, product docs, and past resolutions.",
          reads: "Brand context",
          writes: "4 citations",
          duration: "1.1s",
          tool: "Docs",
          status: "done",
        },
        {
          name: "Escalation agent",
          role: "Stages the cited reply and flags any unresolved edge case.",
          reads: "Citations",
          writes: "Zendesk draft",
          duration: "Pending",
          tool: "Zendesk",
          status: "ready",
        },
      ],
    },
    watch: {
      key: "watch",
      tab: "Competitor watch",
      source: "Web + AEO",
      destination: "Slack",
      confidence: "91%",
      sourcesLabel: "11 sources checked",
      avgTime: "Weekly scan · Brief",
      runTitle: "Market brief · Week 14",
      monogram: "W14",
      draftTitle: "Three changes worth acting on",
      draftSub: "Weekly summary for Slack",
      draftBody: "A rival launched an office-design page, gained two Answer Engine citations, and shifted positioning. Suggested response included.",
      fieldOneLabel: "Top shift",
      fieldOneValue: "New office page · +2 cites",
      fieldTwoLabel: "Recommended move",
      fieldTwoValue: "Update comparison page",
      fieldTwoFlagged: false,
      approveLabel: "Post to Slack",
      approvedLabel: "Posted to Slack",
      agents: [
        {
          name: "Monitor agent",
          role: "Tracks chosen rivals across websites, campaigns, and Answer Engines.",
          reads: "Web + AEO",
          writes: "Change log",
          duration: "2.1s",
          tool: "Monitors",
          status: "done",
        },
        {
          name: "Diff agent",
          role: "Filters noise and isolates positioning, offer and content shifts.",
          reads: "Weekly diffs",
          writes: "3 key findings",
          duration: "1.3s",
          tool: "Diff",
          status: "flagged",
        },
        {
          name: "Brief agent",
          role: "Explains the impact and stages a weekly Slack brief with prioritized actions.",
          reads: "3 findings",
          writes: "Slack brief",
          duration: "Pending",
          tool: "Slack",
          status: "ready",
        },
      ],
    },
  };
}

const workflowOrder: WorkflowKey[] = ["sales", "support", "watch"];

function EdgeArrow({ state, rtl }: { state: "done" | "active" | "idle"; rtl: boolean }) {
  return (
    <svg
      className={`aiw-edge${state === "done" ? " aiw-edge--done" : state === "active" ? " aiw-edge--active" : ""}`}
      viewBox="0 0 28 20"
      fill="none"
      aria-hidden="true"
      style={rtl ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M2 10h21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray={state === "idle" ? "3 3" : undefined} />
      <path d="m18.5 5.8 5 4.2-5 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SolutionsWorkspace({ playing }: { playing: boolean }) {
  const he = useLocale() === "he";
  const tr = (en: string, iw: string) => (he ? iw : en);
  const workflows = getWorkflows(he);

  const [workflowKey, setWorkflowKey] = useState<WorkflowKey>("sales");
  const [activeAgent, setActiveAgent] = useState(1);
  const [autoCycle, setAutoCycle] = useState(true);
  const [approvedMap, setApprovedMap] = useState<Record<WorkflowKey, boolean>>({
    sales: false,
    support: false,
    watch: false,
  });

  const wf = workflows[workflowKey];
  const approved = approvedMap[workflowKey];

  useEffect(() => {
    if (!playing || !autoCycle || approved) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveAgent((prev) => (prev + 1) % 3);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playing, autoCycle, approved, workflowKey]);

  const statusText = (status: AgentNode["status"], isApproved: boolean) => {
    if (isApproved && status === "ready") return tr("Synced", "סונכרן");
    if (status === "done") return tr("Done", "הושלם");
    if (status === "flagged") return tr("Flagged", "סומן");
    return tr("Review", "לאישור");
  };

  const statusClass = (status: AgentNode["status"], isApproved: boolean) => {
    if (isApproved && status === "ready") return "sw-badge sw-badge--ok";
    if (status === "done") return "sw-badge sw-badge--ok";
    if (status === "flagged") return "sw-badge sw-badge--warn";
    return "sw-badge sw-badge--info";
  };

  const nodeIcon = (index: number, isDone: boolean) => {
    if (isDone) return <CheckIcon className="sw-ico-sm" />;
    if (index === 0) return <SearchNodeIcon className="sw-ico-sm" />;
    if (index === 1) return <SlidersNodeIcon className="sw-ico-sm" />;
    return <SendNodeIcon className="sw-ico-sm" />;
  };

  return (
    <WorkspaceShell
      activeRail="solutions"
      moduleLabel={tr("Custom AI", "Custom AI")}
      title={tr("Agent workflows", "תהליכי סוכנים")}
      ariaLabel={tr("Sample Custom AI workspace", "סביבת Custom AI לדוגמה")}
      statusLabel={tr("Approval gate on", "שער אישור פעיל")}
      headerActions={
        <button
          type="button"
          className="sw-chip-btn"
          aria-pressed={!autoCycle}
          onClick={() => setAutoCycle((v) => !v)}
        >
          {autoCycle ? <PauseIcon className="sw-ico-xs" /> : <PlayIcon className="sw-ico-xs" />}
          {autoCycle ? tr("Pause trace", "השהיה") : tr("Resume trace", "המשך")}
        </button>
      }
    >
      <div className="sw-tools">
        <nav aria-label={tr("Choose workflow", "בחרו תהליך")}>
          {workflowOrder.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={workflowKey === key}
              onClick={() => {
                setWorkflowKey(key);
                setActiveAgent(1);
              }}
            >
              {workflows[key].tab}
              {workflowKey === key ? (
                <motion.span
                  layoutId="sol-tab-indicator"
                  className="sw-tools__tab-indicator"
                  transition={SPRING_INDICATOR}
                  aria-hidden="true"
                />
              ) : null}
            </button>
          ))}
        </nav>
        <div className="sw-tools__right">
          <span className="aiw-route-pill">
            {wf.source}
            <em aria-hidden="true">{he ? "←" : "→"}</em>
            {wf.useHubspotLogo && <BrandMark name="hubspot" size={13} />}
            {wf.destination}
          </span>
        </div>
      </div>

      <div className="sw-card">
        <div className="sw-card-kpi">
          <div className="sw-card-kpi__left">
            <span className="sw-card-kpi__label">{tr("Fit confidence", "רמת ביטחון")}</span>
            <strong className="sw-card-kpi__value">{wf.confidence}</strong>
            <span className="sw-delta-pill">
              <CheckIcon className="sw-ico-xs" />
              {wf.sourcesLabel}
            </span>
            <span className="sw-card-kpi__sub">{wf.avgTime}</span>
          </div>
        </div>

        <div className="aiw-canvas-body">
          <div className="aiw-flow-row">
            {wf.agents.map((agent, index) => {
              const isActive = activeAgent === index;
              const isComplete = approved || index < activeAgent;
              return (
                <div key={agent.name} style={{ display: "contents" }}>
                  <button
                    type="button"
                    className="aiw-node"
                    data-active={isActive ? "true" : undefined}
                    data-complete={!isActive && isComplete ? "true" : undefined}
                    aria-pressed={isActive}
                    onClick={() => {
                      setAutoCycle(false);
                      setActiveAgent(index);
                    }}
                  >
                    <div className="aiw-node__top">
                      <span className="aiw-node__icon">{nodeIcon(index, isComplete && !isActive)}</span>
                      <span className="aiw-node__time">
                        {approved && index === 2 ? tr("Synced", "סונכרן") : agent.duration}
                      </span>
                    </div>
                    <strong>{agent.name}</strong>
                    <p>{agent.role}</p>
                    <div className="aiw-node__io">
                      <span>{agent.reads}</span>
                      <b>{agent.writes}</b>
                    </div>
                  </button>
                  {index < 2 && (
                    <EdgeArrow
                      rtl={he}
                      state={approved || index < activeAgent ? "done" : index === activeAgent ? "active" : "idle"}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <footer className="sw-card-foot">
          <span>
            {tr("Active step", "שלב פעיל")}: <b>{wf.agents[activeAgent].name}</b>
          </span>
          <span>
            {tr("Pipeline latency", "זמן עיבוד")}: <b>2.3s</b>
          </span>
          <span>
            {tr("Approval gate", "שער אישור")}: <b>{approved ? tr("Approved", "אושר") : tr("Required", "נדרש")}</b>
          </span>
        </footer>
      </div>

      <section className="sw-evidence">
        <header>
          <strong>{wf.runTitle}</strong>
          <span className="sw-evidence__pill">{wf.sourcesLabel}</span>
          <span className="sw-evidence__right">
            {approved ? tr("Approved & synced", "אושר וסונכרן") : tr("Awaiting owner review", "ממתין לאישור")}
          </span>
        </header>
        <div className="sw-split">
          <div className="sw-list">
            <div className="sw-columns">
              <b>{tr("Agent step", "שלב בתהליך")}</b>
              <b>{tr("Tool", "כלי")}</b>
              <b>{tr("Status", "מצב")}</b>
            </div>
            {wf.agents.map((agent, index) => (
              <button
                key={agent.name}
                type="button"
                className="sw-row"
                aria-pressed={activeAgent === index}
                onClick={() => {
                  setAutoCycle(false);
                  setActiveAgent(index);
                }}
              >
                <span className="sw-row__title">{agent.name}</span>
                <span className="sw-row__meta">
                  {agent.tool === "HubSpot" && <BrandMark name="hubspot" size={12} />}
                  {agent.tool}
                </span>
                <small className={statusClass(agent.status, approved)}>{statusText(agent.status, approved)}</small>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              className="sw-proof"
              key={workflowKey}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.24, ease: EASE_SILK }}
            >
              <div className="aiw-deal-head">
                <span className="aiw-deal-badge">{wf.monogram}</span>
                <div>
                  <h4>{wf.draftTitle}</h4>
                  <span>{wf.draftSub}</span>
                </div>
              </div>
              <p className="sw-proof__desc">{wf.draftBody}</p>
              <div className="aiw-fields">
                <div className="aiw-field">
                  <small>{wf.fieldOneLabel}</small>
                  <b>{wf.fieldOneValue}</b>
                </div>
                <div className={`aiw-field${wf.fieldTwoFlagged ? " aiw-field--flag" : ""}`}>
                  <small>
                    {wf.fieldTwoFlagged && <AlertIcon className="sw-ico-xs" />}
                    {wf.fieldTwoLabel}
                  </small>
                  <b>{wf.fieldTwoValue}</b>
                </div>
              </div>
              <footer className={`sw-action-bar sw-action-bar--interactive${approved ? " sw-action-bar--approved" : ""}`}>
                {approved ? (
                  <>
                    <span className="sw-action-bar__tag">
                      <CheckIcon className="sw-ico-xs" />
                      {wf.approvedLabel}
                    </span>
                    <button
                      type="button"
                      className="sw-approve-btn sw-approve-btn--reset"
                      onClick={() => setApprovedMap((prev) => ({ ...prev, [workflowKey]: false }))}
                    >
                      {tr("Reset", "איפוס")}
                    </button>
                  </>
                ) : (
                  <>
                    <span>{tr("Your team reviews before updating.", "הצוות מאשר לפני העדכון.")}</span>
                    <button
                      type="button"
                      className="sw-approve-btn"
                      onClick={() => {
                        setApprovedMap((prev) => ({ ...prev, [workflowKey]: true }));
                        setActiveAgent(2);
                      }}
                    >
                      <CheckIcon className="sw-ico-xs" />
                      {wf.approveLabel}
                    </button>
                  </>
                )}
              </footer>
            </motion.article>
          </AnimatePresence>
        </div>
      </section>
    </WorkspaceShell>
  );
}
