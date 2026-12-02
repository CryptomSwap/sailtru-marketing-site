# SailTru Brand Language & AEO Lingo Guide

**Status:** Implemented v1.0 (applied across EN & HE marketing site)  
**Date:** 2026-12-02  
**Scope:** Canonical brand vocabulary, voice, AEO terminology, competitor benchmarks (Peec AI & Profound), and bilingual EN/HE lexicon for [sailtru.com](https://sailtru.com), product UI previews, decks, and marketing copy.  
**Companion docs:** [`docs/what-sailtru-is.md`](./what-sailtru-is.md) (company identity & loop)

---

## 1. Strategic Posture: Why We Are Changing Our Language

SailTru's current copy across `src/messages/en.json` and `src/messages/he.json` drifts between three registers:
1. **Abstract consultancy jargon** (`Signal landscape`, `Territories`, `Friction risk`, `Business intelligence and applied AI`).
2. **Overly cautious small-agency prose** (`Website Analysis`, `Opportunity report`, `Enquiry route`, `What we observed`).
3. **Inconsistent category acronyms & brand spelling** (mixing `GEO`, `AEO`, `AI answers`, `generative visibility`, and alternating `SailTru` / `Sailtru` / `SailTrue`).

Meanwhile, category leaders in AI search — specifically **Peec AI** and **Profound** — have standardized a crisp, metric-fluent product vocabulary that marketing teams, growth leads, agencies, and founders now recognize immediately.

### Our Target Direction (Agreed Foundation)
- **Hybrid Identity:** Adopt Peec AI & Profound's sharp, modern AEO/AI Search lingo inside our visibility pillar, while preserving SailTru's broader **three-pillar identity**:
  1. **Visibility & AEO** (formerly "Website Analysis")
  2. **Custom AI** (supervised workflow agent teams)
  3. **SailTru Studio** (AI-powered campaign & creative execution)
- **Category Standard:** Standardize on **AEO (Answer Engine Optimization)** — following Profound's convention — paired with plain-English anchors (**AI Search**, **Answer Engines**, **AI Visibility**).
- **Voice & Register:** **Sharp, product-led B2B** (Peec/Profound feel) — crisp, metric-fluent, zero fluff, built for growth/marketing teams and founders.
- **Brand Name Rule:** Always write **`SailTru`** in customer-facing English and Hebrew UI/copy (including **`SailTru Studio`**). Retire `Sailtru` and `SailTrue` from public copy.

---

## 2. What We Learn From Competitors (And What We Leave Behind)

### 2.1 Peec AI (`peec.ai`) — Clarity, Core Metrics, and Action Framing

**What Peec AI gets right (Adopt):**
- **The Core Metric Triad:** **`Visibility`**, **`Position`**, and **`Sentiment`** — immediately legible, zero explanation needed.
- **Mention vs. Citation Distinction:** Clearly separates **Brand Mentions** (the answer names your brand) from **Source Citations** (your URL/content was *used* or *cited* to build the answer).
- **Source Classification:** Groups citations into **Owned** (your site), **Earned / Editorial** (press, reviews, G2, industry lists), and **Community / UGC** (Reddit, LinkedIn, forums).
- **Prompt-Centric Framing:** Buyers think in **Prompts** (real buyer questions across engines), tagged by topic, persona, country, and funnel stage.
- **Actions → Impact Loop:** Turns findings into concrete **`Actions`** (technical blockers, page optimizations, content briefs, earned placements, inaccurate-claim fixes) with **`Relative impact`** ratings and before/after **`Impact`** tracking.
- **Restraint:** Short sentences, clean UI labels, honest caveats (explicitly notes that AI answers shift for many reasons and ratings do not guarantee rankings).

**What Peec AI does that does NOT fit SailTru (Leave behind):**
- **Monitoring-only ceiling:** Peec is primarily a self-serve analytics dashboard; SailTru actually *builds and ships* the website changes, custom agent systems, and campaign assets.
- **GEO as primary acronym:** Peec leans on `GEO` (`GEO Report`, `GEO strategy`, `GEO agency`). SailTru standardizes on **`AEO`**.
- **SaaS Free-Trial CTA:** Peec's `Start Free Trial` doesn't fit SailTru's diagnostic-to-delivery commercial model.

---

### 2.2 Profound (`tryprofound.com`) — AEO Authority, Agentic Execution, and Brand Context

**What Profound gets right (Adopt):**
- **Category Ownership via `AEO` & `Answer Engines`:** Frames ChatGPT, Perplexity, Claude, Gemini, Google AI Overviews, and Google AI Mode collectively as **Answer Engines** and the discipline as **AEO (Answer Engine Optimization)**.
- **High-Signal Diagnostic Vocabulary:**
  - **`Answer Engine Insights`** — how answer engines describe, rank, and compare your category.
  - **`Citation Analytics`** & **`Citation Decay`** — tracking which sources win citations and which pages are losing them.
  - **`Prompt Volumes` / `Prompt Demand`** — prioritizing what buyers actually ask AI, not guesswork.
  - **`FactCheck` / Brand Accuracy** — catching outdated specs, wrong categories, or inaccurate claims AI repeats about you and tracing them back to the source.
  - **`Agent Analytics` / AI Crawler Access** — seeing how AI bots crawl, read, cite, and refer traffic to your pages.
- **Human-in-the-Loop Execution Language:** Profound makes agentic work feel safe and concrete with crisp operational verbs:
  - *"Identifies the work worth doing, drafts it, and pings you for approval."*
  - *"All staged as drafts — nothing live until you approve."*
- **Living `Brand Context`:** Positioning, audience, competitors, offerings, and strategy stored as structured context that keeps agents accurate as the business evolves. This maps directly onto SailTru's **Custom AI** and **SailTru Studio** pillars.

**What Profound does that does NOT fit SailTru (Leave behind):**
- **Fortune-100 Enterprise Bloat:** Heavy enterprise-governance positioning (`Command Center`, `SCIM`, `RBAC`, `third of the Fortune 100`) feels oversized for agile founders and mid-market teams.
- **Single-Persona "AI Marketer" Lock-in:** Profound narrows agents to marketing tasks. SailTru's **Custom AI** pillar spans sales, support, operations, CRM handoffs, and internal knowledge — not just marketing content.

---

### 2.3 Quick Reference: Execution Peers (AirOps & Relevance AI)

For **Pillar 2 (Custom AI)** and **Pillar 3 (SailTru Studio)**, borrow precision without adopting jargon:
- **Borrow:** `specialist agents`, `triggers`, `connected to your stack`, `approval gates`, `quality checks / evals`, `measured on outcomes`, `from insight to execution`.
- **Skip:** `AI Factories`, `industrialize your revenue supply chain`, `agent sprawl`, `AI workforce`.

---

## 3. SailTru's Three-Pillar Language Architecture

SailTru connects **intelligence** to **execution** across three named pillars. Every pillar has a crisp product name, one job, and shared connective tissue (**evidence → priority → shipped system → measured impact**).

| Pillar | Proposed Name (EN) | Proposed Name (HE) | Core Job | Key Lingo |
| --- | --- | --- | --- | --- |
| **Pillar 1** | **AI Visibility & AEO** *(tab: `AEO & Visibility` or `AI Visibility`)* | **נראות AI ו-AEO** *(טאב: `נראות AI` / `AEO ונראות`)* | Measure how your brand appears in Google and Answer Engines, benchmark competitors, and prioritize the exact fixes that move the needle. | AEO, SEO, Answer Engines, Visibility Score, Position, Sentiment, Share of Voice, Tracked Prompts, Citations, Citation Gaps, AI Crawler Access, Prioritized Actions |
| **Pillar 2** | **Custom AI** *(or `AI Agent Systems`)* | **מערכות AI מותאמות** *(טאב: `Custom AI` / `סוכני AI`)* | Turn a real operational workflow into a supervised team of specialist agents connected to your CRM, inbox, and company knowledge. | Specialist Agents, Agent Team, Connected to Your Stack, Brand & Company Context, Triggers, Draft → Review → Approve, Human-in-the-Loop, Measured Outcomes |
| **Pillar 3** | **SailTru Studio** | **SailTru Studio** | Combine your website intelligence, competitor research, and brand context to run an AI-powered campaign agent — ads, social, and landing pages from one brief. | Campaign Agent, Brand Context, Creative Direction, Paid & Organic Creative, Channel Cutdowns, Campaign Pages, Ready for Review |

> **The Connecting Spine (Across All Three Pillars):**  
> **See where you stand → Prioritize what matters → Ship the system → Measure the impact.**

---

## 4. Voice, Tone & Writing Rules

### Voice Attributes
1. **Metric-Fluent, Never Buzzword-Heavy:** Speak the real language of growth and product teams (`Visibility`, `Citations`, `Share of Voice`, `Conversion`, `Approval gate`), never vague filler (`holistic`, `seamless`, `supercharge`, `signal landscape`, `synergy`).
2. **Product-Led & Concrete:** Show the mechanism, not a slogan. Name the engine (`ChatGPT`, `Perplexity`, `Claude`, `Gemini`, `Google AI Overviews`), the artifact (`content brief`, `schema fix`, `CRM draft`), and the human checkpoint (`staged for review`).
3. **Calm Conviction:** Confident without hype. State the gap clearly; never manufacture panic with fake loss estimates.
4. **Evidence-First Honesty:** Keep SailTru's sharpest trust differentiator — label sample workspaces clearly, distinguish observed evidence from claimed lift, and never promise guaranteed AI rankings.
5. **Tight Rhythm:** Short headlines (3–7 words). One idea per sentence. Strong transitive verbs (`track`, `benchmark`, `cite`, `prioritize`, `stage`, `ship`, `verify`).

### Writing Check (Pass / Fail)
- **Fail (old):** *"SailTru evaluates each layer independently and systemically — from search and generative engine visibility to UX, trust, and conversion."*
- **Pass (new):** *"Track your Visibility, Position, and Sentiment across Google and Answer Engines — then turn citation gaps and conversion leaks into shipped fixes."*

- **Fail (old):** *"See what customers find about you. We compare your website, competitors and AI answers to uncover missing information."*
- **Pass (new):** *"See how Answer Engines rank and describe your brand. Spot missed prompts, lost citations, and where competitors take the recommendation."*

---

## 5. Canonical Lexicon (English & Hebrew)

### A. Category & Platforms

| Concept | Canonical EN | Canonical HE | Usage Rule | Avoid |
| --- | --- | --- | --- | --- |
| Discipline acronym | **AEO** (Answer Engine Optimization) | **AEO** (אופטימיזציה למנועי תשובות) | Primary acronym everywhere. Spell out on first mention in long-form copy. Use `GEO` *only* in SEO metadata or FAQ aliases if buyers search for it. | Mixing `GEO`, `LLMO`, `AI SEO` randomly across sections |
| Traditional search | **SEO** / **Google Search** | **SEO** / **חיפוש בגוגל** | Pair naturally as **`SEO & AEO`** or **`Google & Answer Engines`**. | `search visibility` (too vague when paired with AEO) |
| AI platforms (group) | **Answer Engines** / **AI Search** | **מנועי תשובות (Answer Engines)** / **חיפוש AI** | Use **AI Search** for the channel/behavior, **Answer Engines** for the platforms (ChatGPT, Perplexity, Claude, Gemini, Google AI Overviews, Google AI Mode). | `AI assistants` (too passive), `generative engines` (clunky), `LLM-powered platforms` |
| Overall visibility | **AI Visibility** | **נראות ב-AI** / **AI Visibility** | Headline-friendly term for how often and how well a brand shows up in AI Search. | `generative visibility`, `discovery signals` |

---

### B. Pillar 1 — Visibility & AEO Metrics, Diagnostics & Actions

| Concept | Canonical EN | Canonical HE | Definition / Usage Rule | Avoid |
| --- | --- | --- | --- | --- |
| Primary visibility metric | **Visibility Score** / **Visibility** | **ציון נראות** / **נראות** | Share of tracked prompts where your brand is mentioned. | `AI answer coverage` (fine as subtitle, weaker as KPI name) |
| Ranking in AI response | **Position** *(or `Avg. Position`)* | **מיקום** *(או `מיקום ממוצע`)* | Where your brand appears in an AI answer or recommendation list (#1, #2, etc.). | `placement` |
| How AI frames the brand | **Sentiment** | **סנטימנט** *(או `תפיסת מותג`)* | Tone and framing of brand mentions in AI answers (positive, neutral, negative). | `brand feel` |
| Competitive share | **Share of Voice (SoV)** | **נתח נוכחות (Share of Voice)** | Your brand's share of mentions relative to tracked competitors. | `נתח קול` (too literal in Hebrew) |
| Buyer queries tested | **Prompts** / **Tracked Prompts** | **פרומפטים** / **שאילתות במעקב** | Real buyer questions monitored across Answer Engines (e.g., *"Best office design studio for a 50-person team"*). | `tested customer question` (too wordy for UI tables) |
| Query demand | **Prompt Volume** / **Prompt Demand** | **נפח פרומפטים** / **ביקוש ב-AI** | Estimated buyer demand behind a prompt or topic cluster. | — |
| Brand named in answer | **Brand Mention** | **אזכור מותג** | The AI answer explicitly names your brand. | Mixing mentions and citations as synonyms |
| URL/page used as source | **Source Citation** / **Citation** | **ציטוט מקור** / **ציטוטים** | Your page or domain is cited or used by an Answer Engine to construct its response. | `reference link` |
| Source type breakdown | **Owned / Earned / Community Sources** | **מקורות בבעלות / עריכה וביקורות / קהילות** | Owned = your site; Earned = editorial, press, G2/review sites; Community/UGC = Reddit, LinkedIn, forums. | `third-party web mentions` |
| Losing citations over time | **Citation Gap** / **Citation Decay** | **פער ציטוטים** / **שחיקת ציטוטים** | Prompts where competitors get cited instead of you (`Gap`) or pages losing citations (`Decay`). | `missing expertise` (okay in narrative, weak in product UI) |
| Wrong/outdated AI claims | **Brand Accuracy** / **Inaccurate Claims** | **דיוק מותג** / **טענות שגויות ב-AI** | When Answer Engines repeat outdated pricing, wrong positioning, or legacy categories (e.g. calling a commercial studio "residential-only"). | `wrong description` |
| Technical AI readability | **AI Crawler Access** & **Schema** | **נגישות לסורקי AI** ו-**סכמה (Schema)** | Whether AI bots can crawl, parse, and verify your structured pages cleanly. | `technical health` (too generic) |
| Rival comparison | **Competitor Benchmark** | **השוואה למתחרים (Benchmark)** | Side-by-side Visibility, Position, Sentiment, and Citation Sources against category rivals. | `competitor watch` (fine for ongoing alert feature, weaker for core analysis view) |
| Prioritized next steps | **Prioritized Actions** / **Action Plan** | **פעולות מתועדפות** / **תוכנית פעולה** | Concrete technical, content, conversion, and earned-source fixes ranked by **Impact** and **Effort**. | `opportunity report`, `findings collected` |
| Live site conversion leaks | **Conversion Leaks** / **Conversion Flow** | **דליפות המרה** / **מסלול המרה** | UX, speed, proof, and booking/CTA friction on your site that drops high-intent visitors after they find you. | `enquiry route` (sounds UK-bureaucratic; use `booking flow` / `conversion path`) |
| Post-ship verification | **Impact** / **Baseline vs. After** | **אימפקט (Impact)** / **לפני מול אחרי** | Measuring Visibility, Citations, and conversions before and after shipped actions. | `honest verification` (internal rule, not a UI label) |

---

### C. Pillar 2 — Custom AI (Workflow & Agent Systems)

| Concept | Canonical EN | Canonical HE | Definition / Usage Rule | Avoid |
| --- | --- | --- | --- | --- |
| Pillar name | **Custom AI** | **מערכות AI מותאמות** *(או `Custom AI`)* | Bespoke AI agent systems and workflow automations built around a client's real operations. | `intelligent ops`, `applied AI solutions` |
| Single focused agent | **Specialist Agent** | **סוכן ייעודי** | An agent scoped to one defined step (research, qualification, drafting, monitoring). | `bot`, `chatbot` |
| Multi-step system | **Agent Team** / **AI Workflow** | **צוות סוכנים** / **תהליך עבודה ב-AI** | Coordinated specialist agents triggered by your tools and governed by human review. | `AI workforce` (banned per `what-sailtru-is.md`) |
| Shared truth layer | **Brand & Company Context** | **קונטקסט מותג ועסק** | Approved docs, positioning, offers, past projects, and rules that ground agent outputs. | `knowledge base` (too static; "context" signals live alignment) |
| Human safety control | **Approval Gate** / **Staged for Review** | **שער אישור** / **ממתין לאישור** | Agents research, draft, and stage updates in your CRM/inbox — nothing sends or publishes without human sign-off. | `agency-led execution` (confusing), `autonomous promises` |
| Tool integration | **Connected to Your Stack** | **מחובר לכלים שלכם** | Direct integration with HubSpot, Salesforce, Slack, Zendesk, CMS, Gmail, etc. | `integration architecture` |
| Reliability checks | **Quality Checks** / **Source Trail** | **בקרות איכות** / **מקורות מתועדים** | Every agent output cites its sources and flags missing or uncertain data before handoff. | `confidence score` alone without explanation |

---

### D. Pillar 3 — SailTru Studio

| Concept | Canonical EN | Canonical HE | Definition / Usage Rule | Avoid |
| --- | --- | --- | --- | --- |
| Pillar name | **SailTru Studio** | **SailTru Studio** | AI-powered creative & campaign execution informed by your AEO/website scan and competitor research. | `Sailtru Studio`, `סטודיו סיילטרו` (keep brand lockup consistent!) |
| Core engine | **Campaign Agent** | **סוכן קמפיינים** | Combines site scan, social profiles, and competitor positioning into campaign angles, ads, posts, and landing pages. | `content tool` |
| Campaign outputs | **Paid Creative**, **Social Content**, **Campaign Pages** | **קריאייטיב ממומן**, **תוכן לרשתות**, **דפי קמפיין** | Concrete deliverables — video ads, carousels, LinkedIn/IG posts, and high-converting landing pages. | `paid units`, `organic social` (fine as sublabel, "Social Content" is sharper) |
| Multi-format adaptation | **Channel Cutdowns** | **התאמות לכל ערוץ** | Turning one campaign brief into native assets across platforms, sizes, and formats. | — |
| Voice control | **On-Brand, Ready for Review** | **בקול של המותג, מוכן לאישור** | Every ad and post is grounded in brand context and staged for human approval before publishing. | — |

---

### E. Engagement Paths & CTAs (The Two Doors)

| Door | Canonical EN CTA | Canonical HE CTA | When to Use | Avoid |
| --- | --- | --- | --- | --- |
| **Door 1: Analyze / AEO Audit** | **Run AEO Scan →** / **Analyze My Site** | **להרצת סריקת AEO →** / **נתחו את האתר שלי** | Primary input CTA in hero & audit sections. | `Start Free Trial`, `Begin Diagnosis` |
| **Door 1: Sample Preview** | **View Sample Audit** *(or `View Sample Report`)* | **לצפייה בדוח לדוגמה** | Secondary link beside scan input. | `Illustrative readout` |
| **Door 2: Build / Custom AI & Studio** | **Book a Demo** / **Scope Your Workflow** / **Talk to Us** | **לתיאום שיחה** / **אפיינו תהליך עבודה** / **דברו איתנו** | Primary CTA for Custom AI, Studio, and closing sections. | `Discuss your project` (a bit passive; keep only if soft secondary) |

---

## 6. "Say This, Not That" — Migration Map From Current Copy

| Current Copy in Repo (`en.json`) | Problem | New Brand Language (EN) | New Brand Language (HE) |
| --- | --- | --- | --- |
| `Website Analysis` | Sounds like a generic 2015 SEO checker | **AI Visibility & AEO** *(tab: `AI Visibility`)* | **נראות AI ו-AEO** *(טאב: `נראות AI`)* |
| `Business intelligence and applied AI.` | Abstract consultancy phrasing | **Win AI Search. Ship Custom AI.** *(or `AI Visibility, Custom Agents, and Creative Execution.`)* | **לנצח בחיפוש AI. לבנות מערכות AI שעובדות.** |
| `SEO · GEO · Custom AI solutions` | Uses GEO + legacy rail phrasing | **SEO & AEO · Custom AI · Studio** *(never as hero clutter)* | **SEO ו-AEO · מערכות AI · Studio** |
| `AI answers` *(alone as category)* | Misses the industry category word | **Answer Engines** / **AI Search (AEO)** | **מנועי תשובות** / **חיפוש AI (AEO)** |
| `Tested customer question` | Wordy, non-standard | **Tracked Prompt** | **פרומפט במעקב** |
| `AI answer coverage` | Invented label | **Visibility Score** / **Prompt Visibility** | **ציון נראות** / **נראות בפרומפטים** |
| `Opportunity report` / `Business review` | Sounds like a PDF consultancy deck | **AEO & Growth Audit** / **Prioritized Action Plan** | **ביקורת AEO וצמיחה** / **תוכנית פעולה מתועדפת** |
| `Enquiry route` / `Enquiry action` | British agency phrasing; low urgency | **Conversion path** / **Booking flow** | **מסלול המרה** / **זרימת תיאום שיחה** |
| `AI describes you as residential-only` | Accurate, make sharper | **Inaccurate AI framing: listed as residential-only** | **טענה שגויה ב-AI: מוצגים כמגורים בלבד** |
| `Signal landscape` / `Territories` / `Friction risk` | Internal jargon | **Retire completely** | **להוציא משימוש** |
| `Sailtru Studio` / `SailTrue` | Inconsistent brand spelling | **SailTru** / **SailTru Studio** | **SailTru** / **SailTru Studio** |

---

## 7. Hebrew (`he`) Brand Language Rules

Israeli B2B marketing, product, and founder teams speak **modern tech-fluent Hebrew** — never stiff dictionary translations.

1. **Keep Industry Acronyms & Proper Nouns in English (LTR):**
   - Always keep: `SailTru`, `SailTru Studio`, `AEO`, `SEO`, `AI`, `CRM`, `B2B`, `ChatGPT`, `Perplexity`, `Claude`, `Gemini`, `Google AI Overviews`, `HubSpot`, `Slack`.
   - Avoid translating `SailTru` phonetically (`סיילטרו`). Always write **`SailTru`** so the brand mark stays consistent across languages.
2. **Use Natural Israeli Marketing/Product Lingo:**
   - Use **`פרומפטים`** (not `שאלות לקוחות שנבדקו`), **`ציטוטים ומקורות`** (not `אזכורי מקור`), **`סנטימנט`** (not `טון רגשי`), **`נתח נוכחות (Share of Voice)`** (not `נתח קול`), **`דליפות המרה`** (works great!), **`טיוטה לאישור`** (crisp and natural).
   - For **`Answer Engines`**, write **`מנועי תשובות`** on first mention (or **`מנועי תשובות (AI Search)`**), and **`חיפוש AI`** or **`מנועי AI`** in tight UI spots.
3. **Avoid "Translationese":**
   - Don't mirror English punctuation or passive structure word-for-word.
   - Example: Instead of `"מודיעין עסקי ובינה מלאכותית יישומית"`, write `"נראות בחיפוש AI, מערכות סוכנים מותאמות וקריאייטיב שממיר"`.
4. **Match Register to English:**
   - Keep Hebrew equally crisp, confident, and direct — address the reader consistently in **plural (`אתם` / `שלכם`)**, matching Israeli B2B SaaS norms (currently `he.json` occasionally slips into singular `שלך` in `harbor.meta` and `harbor.hero` — standardize to plural `שלכם`).

---

## 8. Worked Before / After Examples (Hero & Story Openings)

These are **working drafts** to test the new brand language against real slots in `src/messages/en.json` and `src/messages/he.json`. Nothing in code has been changed yet.

### 8.1 Hero Tab 1 — Visibility & AEO (`companyHero.analysis`)

| Slot | Current EN | Proposed EN | Proposed HE |
| --- | --- | --- | --- |
| Tab label | `Website Analysis` | **AI Visibility & AEO** *(or `AI Visibility`)* | **נראות AI ו-AEO** *(או `נראות AI`)* |
| H1 | `Measure your visibility.` | **Win the answers** *buyers trust.* *(alt: `Track and win` `AI Search.`)* | **לנצח בתשובות** *שלקוחות סומכים עליהן.* |
| Body | `See how your website appears in search and AI answers, where competitors lead, and what to improve first.` | **Track your Visibility, Position, Sentiment, and Citations across Google and Answer Engines — then get a prioritized action plan to outrank competitors.** | **עקבו אחרי הנראות, המיקום, הסנטימנט והציטוטים שלכם בגוגל ובמנועי התשובות — וקבלו תוכנית פעולה מתועדפת לעקוף את המתחרים.** |
| Secondary CTA | `View sample report` | **View sample AEO audit** | **לצפייה בביקורת AEO לדוגמה** |

### 8.2 Hero Tab 2 — Custom AI (`companyHero.solutions`)

| Slot | Current EN | Proposed EN | Proposed HE |
| --- | --- | --- | --- |
| Tab label | `Custom AI` | **Custom AI** | **Custom AI** *(או `מערכות AI`)* |
| H1 | `Turn a workflow into an AI system.` | **Turn real workflows into** *supervised AI agents.* | **הפכו תהליכי עבודה** *לצוותי סוכני AI מפוקחים.* |
| Body | `Give us one operational process. We connect your tools and build a supervised agent team that researches, decides, drafts, updates systems and hands the work to your people for approval.` | **Pick one high-friction workflow. We wire specialist agents into your CRM, inbox, and company context — they research, draft, and stage updates; your team approves before anything ships.** | **בחרו תהליך אחד שמאט את הצוות. אנחנו מחברים סוכנים ייעודיים ל-CRM, לתיבת הפניות ולקונטקסט העסקי שלכם — הם חוקרים, מנסחים ומכינים טיוטות; הצוות שלכם מאשר לפני שמשהו יוצא החוצה.** |
| CTA | `Describe your workflow` | **Scope a workflow** | **אפיינו תהליך עבודה** |

### 8.3 Hero Tab 3 — SailTru Studio (`companyHero.studio`)

| Slot | Current EN | Proposed EN | Proposed HE |
| --- | --- | --- | --- |
| Tab label | `Sailtru Studio` | **SailTru Studio** | **SailTru Studio** |
| H1 | `Your own AI campaign agent.` | **An AI campaign agent** *trained on your market.* | **סוכן קמפיינים מבוסס AI** *שמכיר את השוק שלכם.* |
| Body | `Share your social pages. Your agent combines them with your website scan, researches competitors on its own, and creates the video ad or social post plan you choose.` | **Grounded in your AEO scan, social channels, and competitor benchmarks — SailTru Studio turns market gaps into video ads, social content, and campaign pages staged for your review.** | **מבוסס על סריקת ה-AEO, הערוצים החברתיים והמתחרים שלכם — SailTru Studio הופך פערי שוק למודעות וידאו, תוכן לרשתות ודפי קמפיין מוכנים לאישורכם.** |
| CTA | `Discuss your Studio setup` | **Launch your Studio** *(or `Book a Studio walkthrough`)* | **לתיאום הקמת Studio** |

### 8.4 Harbor Story Opening (`harbor.story.find`)

| Slot | Current EN | Proposed EN | Proposed HE |
| --- | --- | --- | --- |
| Chapter label | `Search & AI visibility` | **AEO & AI Visibility** | **AEO ונראות ב-AI** |
| Title | `See what customers find about you.` | **See what Answer Engines** *say about you.* | **גלו מה מנועי התשובות** *אומרים עליכם.* |
| Summary | `We compare your website, competitors and AI answers to uncover missing information and missed opportunities.` | **We monitor buyer prompts across ChatGPT, Perplexity, and Google — surfacing missed citations, inaccurate brand claims, and where competitors win the recommendation.** | **אנחנו מנטרים פרומפטים של לקוחות ב-ChatGPT, Perplexity וגוגל — וחושפים ציטוטים חסרים, טענות שגויות על המותג ואיפה המתחרים מקבלים את ההמלצה במקומכם.** |

---

## 9. Open Items to Refine Together

Before we apply this language across `src/messages/en.json` and `src/messages/he.json`, let's lock in a few final nuances together:
1. **Tab 1 Short Label:** Do you prefer **`AI Visibility`** (cleaner, 2 words) or **`AI Visibility & AEO`** (explicit acronym in the tab)?
2. **Hero Tab 1 Headline:** Do you prefer outcome-led (**`Win the answers buyers trust.`**) or metric-led (**`Track and win AI Search.`**)?
3. **Report vs. Audit Naming:** Should the interactive sample stay **`Sample Report`** (familiar) or shift to **`Sample AEO Audit`** (sharper, more Peec/Profound)?
4. **Rollout Scope:** Once we finalize this file, should we update:
   - Only the homepage (`companyHero` + `harbor` in `en.json` and `he.json`), or
   - The full site including subpages (`/services`, `/how-we-work`, `/work`, `/contact`, and metadata)?
