"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { WorkspaceShell } from "./workspace-shell";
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
  confidence: string;
  sourcesLabel: string;
  avgTime: string;
  runTitle: string;
  draftTitle: string;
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
        confidence: "94%",
        sourcesLabel: "6 מקורות נבדקו",
        avgTime: "זמן הרצה 42 שנ׳ · אישור אנושי",
        runTitle: "הרצה חיה · Northwind Logistics",
        draftTitle: "Northwind · הזדמנות מתאימה",
        draftBody: "מעבר משרד ל־40 עובדים במרץ. התאמה גבוהה — כדאי לבקש תוכנית קומה ותקציב לפני הכנת הצעה.",
        fieldOneLabel: "היקף ותזמון",
        fieldOneValue: "40 עובדים · מרץ",
        fieldTwoLabel: "פרט חסר לטיפול",
        fieldTwoValue: "טווח תקציב חסר",
        fieldTwoFlagged: true,
        approveLabel: "אישור ועדכון HubSpot",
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
        avgTime: "זמן הרצה 18 שנ׳ · אישור נציג",
        runTitle: "פנייה #4821 · שאלת SLA ומשלוח",
        draftTitle: "תשובה מבוססת מקורות מוכנה",
        draftBody: "נוסחה תשובה ממדיניות השירות המאושרת. סעיף האספקה החריג סומן לאישור נציג לפני שליחה.",
        fieldOneLabel: "מסמכים שצוטטו",
        fieldOneValue: "מדיניות SLA + מדריך v4",
        fieldTwoLabel: "סומן לבדיקה",
        fieldTwoValue: "מועד משלוח חריג",
        fieldTwoFlagged: true,
        approveLabel: "אישור ושליחה ב־Zendesk",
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
        source: "אתרים + AI",
        destination: "Slack",
        confidence: "91%",
        sourcesLabel: "11 מקורות נבדקו",
        avgTime: "סריקה שבועית · בריף לצוות",
        runTitle: "עדכון שוק · שבוע 14",
        draftTitle: "שלושה שינויים שכדאי להגיב אליהם",
        draftBody: "מתחרה השיק עמוד משרדים, קיבל שני אזכורי AI ושינה מיצוב. צורפה תגובה מוצעת לעמוד השירות.",
        fieldOneLabel: "שינוי עיקרי",
        fieldOneValue: "עמוד משרדים חדש +2 אזכורים",
        fieldTwoLabel: "המלצה לצוות",
        fieldTwoValue: "עדכון עמוד השוואה",
        fieldTwoFlagged: false,
        approveLabel: "פרסום בריף ב־Slack",
        approvedLabel: "פורסם בערוץ Slack",
        agents: [
          {
            name: "סוכן ניטור",
            role: "עוקב אחרי אתרי מתחרים, קמפיינים ותשובות AI.",
            reads: "אתרים + AI",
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
      confidence: "94%",
      sourcesLabel: "6 sources verified",
      avgTime: "Avg. run 42s · Human approval",
      runTitle: "Live run · Northwind Logistics",
      draftTitle: "Northwind · Qualified opportunity",
      draftBody: "40-person office move planned for March. Strong fit — ask for the floor plan and budget before preparing the proposal.",
      fieldOneLabel: "Scope & timing",
      fieldOneValue: "40 seats · March move",
      fieldTwoLabel: "Flagged gap",
      fieldTwoValue: "Budget range missing",
      fieldTwoFlagged: true,
      approveLabel: "Approve & sync to HubSpot",
      approvedLabel: "Synced to HubSpot",
      agents: [
        {
          name: "Research agent",
          role: "Matches the enquiry to the company site, team size and location.",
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
          role: "Drafts the HubSpot deal record and follow-up for sales review.",
          reads: "Qualified lead",
          writes: "HubSpot draft",
          duration: "Awaiting",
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
      avgTime: "Avg. run 18s · Agent review",
      runTitle: "Ticket #4821 · SLA & delivery question",
      draftTitle: "Source-backed reply ready",
      draftBody: "Drafted from approved policies and past resolutions. The uncertain delivery detail is highlighted for a person to confirm.",
      fieldOneLabel: "Cited sources",
      fieldOneValue: "SLA Policy + Guide v4",
      fieldTwoLabel: "Needs confirmation",
      fieldTwoValue: "Custom delivery window",
      fieldTwoFlagged: true,
      approveLabel: "Approve & send via Zendesk",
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
          role: "Searches approved policies, product docs and past resolutions.",
          reads: "Approved docs",
          writes: "4 citations",
          duration: "1.1s",
          tool: "Docs",
          status: "done",
        },
        {
          name: "Escalation agent",
          role: "Drafts the cited reply and highlights any unresolved edge case.",
          reads: "Citations",
          writes: "Zendesk draft",
          duration: "Awaiting",
          tool: "Zendesk",
          status: "ready",
        },
      ],
    },
    watch: {
      key: "watch",
      tab: "Competitor watch",
      source: "Web + AI answers",
      destination: "Slack",
      confidence: "91%",
      sourcesLabel: "11 sources checked",
      avgTime: "Weekly scan · Team brief",
      runTitle: "Market brief · Week 14",
      draftTitle: "Three changes worth acting on",
      draftBody: "A rival launched an office-design page, gained two AI mentions and shifted positioning. Suggested response included.",
      fieldOneLabel: "Top shift",
      fieldOneValue: "New office page · +2 AI cites",
      fieldTwoLabel: "Recommended move",
      fieldTwoValue: "Update comparison page",
      fieldTwoFlagged: false,
      approveLabel: "Post brief to Slack",
      approvedLabel: "Posted to Slack",
      agents: [
        {
          name: "Monitor agent",
          role: "Tracks chosen rivals across websites, campaigns and AI answers.",
          reads: "Web + AI",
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
          role: "Explains the impact and drafts a weekly Slack brief with actions.",
          reads: "3 findings",
          writes: "Slack brief",
          duration: "Awaiting",
          tool: "Slack",
          status: "ready",
        },
      ],
    },
  };
}

const workflowOrder: WorkflowKey[] = ["sales", "support", "watch"];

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
    if (isApproved && status === "ready") return tr("✓ Synced", "✓ סונכרן");
    if (status === "done") return tr("✓ Done", "✓ הושלם");
    if (status === "flagged") return tr("Flagged", "סומן");
    return tr("Review", "לאישור");
  };

  const statusClass = (status: AgentNode["status"], isApproved: boolean) => {
    if (isApproved && status === "ready") return "sw-badge sw-badge--ok";
    if (status === "done") return "sw-badge sw-badge--ok";
    if (status === "flagged") return "sw-badge sw-badge--warn";
    return "sw-badge sw-badge--info";
  };

  return (
    <WorkspaceShell
      activeRail="solutions"
      moduleLabel={tr("Custom AI", "פתרונות AI")}
      title={tr("Agent workflows", "תהליכי סוכנים")}
      ariaLabel={tr("Sample custom AI workspace", "סביבת פתרונות AI לדוגמה")}
      statusLabel={tr("Supervised", "מפוקח")}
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
            </button>
          ))}
        </nav>
        <button
          type="button"
          className="sw-chip-btn"
          aria-pressed={!autoCycle}
          onClick={() => setAutoCycle((v) => !v)}
        >
          {autoCycle ? tr("❚❚ Pause trace", "❚❚ השהיה") : tr("▶ Resume trace", "▶ המשך")}
        </button>
      </div>

      <div className="sw-metric">
        <b>{tr("Fit confidence", "רמת ביטחון")}</b>
        <strong>{wf.confidence}</strong>
        <span className="sw-metric__delta">✓ {wf.sourcesLabel}</span>
        <small>{wf.avgTime}</small>
      </div>

      <div className="aiw-pipeline">
        <div className="aiw-pipeline__head">
          <span>{tr("Supervised agent team", "צוות סוכנים מפוקח")}</span>
          <div className="aiw-route-pills">
            <b>{wf.source}</b>
            <em aria-hidden="true">{he ? "←" : "→"}</em>
            <b>{wf.destination}</b>
          </div>
        </div>
        <div className="aiw-nodes">
          {wf.agents.map((agent, index) => {
            const isActive = activeAgent === index;
            const isComplete = approved || index < activeAgent;
            return (
              <button
                key={agent.name}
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
                  <span className="aiw-node__index">
                    <i className="aiw-node__dot">{isComplete && !isActive ? "✓" : index + 1}</i>
                    0{index + 1}
                  </span>
                  <span className="aiw-node__time">{approved && index === 2 ? tr("Synced", "סונכרן") : agent.duration}</span>
                </div>
                <strong>{agent.name}</strong>
                <p>{agent.role}</p>
                <div className="aiw-node__io">
                  <span>{agent.reads}</span>
                  <b>{agent.writes}</b>
                </div>
              </button>
            );
          })}
        </div>
        <div className="aiw-trace-bar">
          <div className="aiw-trace-bar__live">
            <i aria-hidden="true" />
            <b>{wf.agents[activeAgent].name}:</b>
            <span>{wf.agents[activeAgent].role}</span>
          </div>
          <div className="aiw-trace-bar__steps" aria-hidden="true">
            {wf.agents.map((agent, index) => (
              <span
                key={agent.name}
                data-state={approved || index < activeAgent ? "done" : index === activeAgent ? "active" : "idle"}
              />
            ))}
          </div>
        </div>
      </div>

      <section className="sw-evidence">
        <header>
          <strong>{wf.runTitle}</strong>
          <span>{wf.sourcesLabel}</span>
          <em>{approved ? tr("✓ Approved", "✓ אושר") : tr("Awaiting owner review", "ממתין לאישור")}</em>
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
                <b>{agent.name}</b>
                <span>{agent.tool}</span>
                <small className={statusClass(agent.status, approved)}>{statusText(agent.status, approved)}</small>
              </button>
            ))}
          </div>

          <article className="sw-proof" key={workflowKey}>
            <span className="sw-proof__eyebrow">
              ◎&#8194;{tr("Draft output", "טיוטת פלט")}&#8194;·&#8194;{wf.destination}
            </span>
            <blockquote>{wf.draftTitle}</blockquote>
            <p className="sw-proof__desc">{wf.draftBody}</p>
            <div className="aiw-fields">
              <div className="aiw-field">
                <small>{wf.fieldOneLabel}</small>
                <b>{wf.fieldOneValue}</b>
              </div>
              <div className={`aiw-field${wf.fieldTwoFlagged ? " aiw-field--flag" : ""}`}>
                <small>{wf.fieldTwoLabel}</small>
                <b>{wf.fieldTwoValue}</b>
              </div>
            </div>
            <footer className={`sw-action-bar sw-action-bar--interactive${approved ? " sw-action-bar--approved" : ""}`}>
              {approved ? (
                <>
                  <b>✓&#8194;{wf.approvedLabel}</b>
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
                    {wf.approveLabel}
                  </button>
                </>
              )}
            </footer>
          </article>
        </div>
      </section>
    </WorkspaceShell>
  );
}
