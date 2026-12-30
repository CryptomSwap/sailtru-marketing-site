# SailTru campaign tracking

## Start using links

1. Run a [homepage scan](https://sailtru.com/en) and verify the administrator email, then open [Campaign links](https://sailtru.com/campaigns) in the same browser. The standalone generator and [local builder](http://localhost:3000/campaigns) also work offline or in development respectively. Choose a placement and set the destination to a public SailTru page, for example `https://sailtru.com/he`.
2. Give the promotion a short campaign name such as `free_scan`. Use that name across all platforms. Change the creative for each variation, for example `video_01` or `static_02`. Use an optional keyword for paid search. Use English labels up to 64 characters and keep names, email addresses, customer IDs, access tokens and personal data out of links.
3. Copy the complete URL into the ad destination, email or social profile. If a platform already adds tags, use one tagging method for each parameter. Tag incoming links only. Use the QR download for print, and test the printed code with a phone. Saved links live in this browser and are separate for the offline file, localhost and production.
4. Open [SailTru's source and campaign report](https://analytics.google.com/analytics/web/#/a420314771p569542801/reports/explorer?params=_u..nav%3Dmaui%26_r.explorerCard..seldim%3D%5B%22sessionSourceMedium%22,%22sessionCampaignName%22%5D&ruid=lifecycle-traffic-acquisition-v2,business-objectives,generate-leads&collectionId=business-objectives&r=lifecycle-traffic-acquisition-v2). The menu path is Reports → Generate leads → Traffic acquisition. Set Session source / medium as the main dimension and add Session campaign using +. Choose sign_up under Key events after data arrives.

For Google Ads, keep [auto-tagging](https://support.google.com/google-ads/answer/3095550?hl=en) enabled and link the Ads account to GA4. The private summary can recognize Google click identifiers as google / cpc. To show a campaign name in the private summary, also supply source, medium and campaign UTMs. The app never stores the click identifier in its attribution record.

## Connect the private report

The [Sailtru Supabase project](https://supabase.com/dashboard/project/pabpeerylexcaaxunars) already has the campaign schema. The migration was applied in SQL Editor. Skip step 2 for this project. Its display name was initially “CryptomSwap's Project”, so use the project reference to distinguish it from the older project in another organization. The [rollback test](../supabase/tests/campaign-access.sql) passed with zero remaining events. A dashboard SQL run does not register the migration in the Supabase CLI history. Reconcile the history before using `db push` on this project.

The [Vercel project serving sailtru.com](https://vercel.com/cryptomswaps-projects/sailtru-marketing-preview/settings/environment-variables) has “preview” in its name. All six settings below have been saved as Production secrets. Keep them out of preview builds. The www host redirects to the configured origin in the updated site so email confirmation, attribution and cookies share one hostname. Deploy the updated code before testing.

Resend verified the dedicated sending domain `auth.sailtru.com` in Ireland. Supabase uses a sending-only credential scoped to this domain, with the sender `signin@auth.sailtru.com`. Both signup and returning-user templates use six-digit codes lasting ten minutes. The project allows ten authentication emails per hour, with a 60-second interval per user. Check capacity before running an ad campaign.

The public Google tag already points to G-SX2BQVH97G. The private dashboard and the new site events need the updated website deployed. The Google report works independently of the private database.

1. Use the same Supabase project as the [scan and email login](scan-report.md). Verify your server environment has `SITE_URL` (exact canonical origin, no trailing slash), `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SCAN_COOKIE_KEY`. Keep the existing scan cookie key if already configured. Enable email confirmations and the six-digit OTP flow. The account owner must be able to receive a code.
2. In the [Supabase dashboard](https://supabase.com/dashboard), choose the project and open SQL Editor → New query. Run [the migration](../supabase/migrations/202612300001_campaigns.sql) once, or apply it using your normal migration process. It creates a private schema and two server-authorized functions. It leaves existing auth users and scan reports alone.
3. Run the following separately as the project administrator. Copy the result directly into the hosting project's **server-only** environment variable `CAMPAIGN_RPC_KEY`. Keep the value private. Do not paste it into chat or commit it.

   ```sql
   select secret from sailtru_private.campaign_key;
   ```

4. Set `CAMPAIGN_ADMIN_EMAIL` to your own verified email. In Vercel use Project → Settings → Environment Variables. Use separate settings per environment. Neither variable should use a NEXT_PUBLIC prefix. No service-role key is needed.
5. Deploy the updated app after the settings are saved. Test in staging first. On the deployed site, run a scan and verify the administrator email using the code. In the same browser open `/campaigns` at the site root. A missing session or a different account gets a 404 in production. Local development on loopback allows the link builder without login. Live results always require the configured owner.

## What to verify

Open a new browser profile with a tagged link, accept tracking, complete a scan, verify a new account and open the report. In a separate admin session reload the private dashboard. Expect a visitor, a completed scan and one new signup. Repeat the login with the same account and confirm signups stay unchanged. Use a second tagged source in the same browser and compare the first and last touch views. A direct visit preserves the previous source. Test decline, withdrawal, English and Hebrew separately.

Use [Tag Assistant](https://tagassistant.google.com/) and GA4 Realtime to verify the deployed Google events, including a single page view on load and each route change. Ad blockers can prevent external collection. GTM-TBCKF9BJ already has enhanced history tracking enabled. The website sends named events directly to its Google destination. Avoid adding another GA4 config tag or a second forwarding rule for the same events. The property has sign_up configured as a key event with no assigned dollar amount.

| Signal | When counted | Decision |
| --- | --- | --- |
| page_view | Google tag on load or history change | Compare reach |
| homepage_scan_start / homepage_scan_complete | Valid submission / successful scan response | Compare scan completion |
| homepage_scan_limited / homepage_scan_unavailable | Throttled or failed request | Investigate lost scans |
| sign_up / login | Email first confirmed during OTP verification / returning login, method email | Compare verified acquisition |
| report_viewed | Verified report page opened | Check report usage |
| booking_click / whatsapp_click / email_click | Labeled contact link clicked | Gauge intent only |

Confirmed meetings and purchases require a verified signal from the booking or payment system. The dashboard counts consenting browsers per campaign, completed scans and newly verified accounts. Signup rate is the percentage of those browsers with at least one signup. A browser may appear in multiple rows. Time windows, blockers, multiple devices, cleared cookies and differing attribution rules can make GA4 and database totals differ.

## Data handling and maintenance

The English and Hebrew prompt gates Google, Meta and campaign storage. The choice cookie lasts 180 days. Cookie settings lets visitors withdraw and clear local tracking cookies. Withdrawal stops future collection. It does not erase prior records. Review notices, provider settings and retention before release.

The 30-day browser window starts on the first measured landing. The record contains a random browser UUID, normalized campaign labels, landing paths and timestamps. Untagged external visits use a referring hostname or recognized search engine. Labels are untrusted and have no authorization role. The server records completed scans by scan UUID and associates the verified Supabase user UUID only with the signup row. The private report returns aggregates. No email, OTP, submitted site or report evidence is added to the campaign record or custom analytics events.

The report covers the previous 30 days. Writes remove expired rows. If tracking stops, schedule or manually run the cleanup below. Deleting an auth user cascades to their signup. For a complete linked browser deletion, delete rows for that browser before deleting the account. Manage provider retention separately.

```sql
delete from sailtru_private.campaign_events where recorded_at < now() - interval '30 days';
```

The site owner should check the first real campaign after deployment and recheck counts following changes to the Google container, authentication or redirects. Monitor server logs for `Campaign recording unavailable`. Recording runs after the response so an outage never holds up a scan or login. The app does not retry dropped measurements. Use a shared rate limit for the public visit endpoint before high-volume traffic.

## Baseline and checks

Pre-change measurement readiness estimate was 58/100 (unreliable for campaign optimization). Decision alignment 22/25, event model 15/20, accuracy 7/20, conversion definitions 9/15, attribution 2/10, maintenance 3/10. Main gaps were overlapping page-view paths, missing funnel events in GA4 and no verified account attribution. Validate production results before making budget decisions.

Run `npm run test:campaign`, `npm run test:scan`, `npm run typecheck` and `npm run build` after code changes.
