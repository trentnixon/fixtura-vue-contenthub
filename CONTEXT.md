# Fixtura Content Hub — Domain Glossary

## Surface

Where an analytics event originated. One of `marketing_site`, `app`, or `hub`. Every tracked event carries a `surface` property. This repo always emits `hub`.

## Hub

The Fixtura Content Hub — this Vue application. All routes in this app use `surface: hub`.

## Pack

A weekly content bundle. Maps to a **Render** in the API and UI.

## Account

A customer account scoped to content delivery. Identified by `Account.id` (also the `accountid` route parameter).

## Organization

The org that owns one or more accounts. Identified by `accountOrganisationDetails.id`. Used as the PostHog `organization` group key.

## User

Not tracked in Hub. Content Hub has no login — context comes from the URL (`accountid`, `renderid`, etc.). User `identify()` is App/marketing only; journey stitch relies on PostHog's anonymous session when the user arrives from another surface on the same browser.

## Language — Pressbox & writeups

**Pressbox**:
The Press Box panel on asset pages where users generate, review, and copy AI writeups. Routes through the CMS Pressbox trigger path when enabled. User-facing copy lives in `src/constants/pressboxCopy.ts`.
_Avoid_: Articles section (internal layout name only), writeup editor

**Writeup**:
An AI-generated sports article for an asset, stored as an AI Article with `structuredOutput`. Display-only in Hub — no manual body editing.
_Avoid_: Article (ambiguous with CMS entity name), blog post

**Generation trigger**:
A user action that queues AI writeup creation via `POST /api/ai-article/trigger`. First generation and regenerations use the same endpoint.
_Avoid_: Request write-up (legacy UI copy on some buttons)

**Regeneration**:
A generation trigger after a writeup already exists. Requires a controlled `requestReason` on the CMS Pressbox path (`user_requested_regeneration`, `editorial_feedback`, or `source_changed`).
_Avoid_: Rewrite (API/docs term), Request a Review (user-facing label — use in UI only, not in domain docs)

**Editorial context**:
Optional user-provided text (max 1000 characters) saved per writeup to steer regeneration. Persisted as `userFeedbackPrompt` in CMS.
_Avoid_: Context (too generic), feedback (CMS trigger-count term)

**Generation attempt count**:
The number of times a writeup has been triggered, including the first generation. Exposed as `feedback.count` in CMS status responses.
_Avoid_: Feedback count, review count, rewrite count

**Request a Review**:
User-facing label for requesting a regeneration — another AI version of the writeup, with or without editorial context or source edits.
_Avoid_: Request rewrite, Regenerate (unless renaming UI deliberately)

## Language — packs & grouping

**Grouping category**:
A grade or slice within one render (route param `groupingcategory`). The grouping category view lists asset types and metrics for that slice only.
_Avoid_: Category without “grouping”; Pack when meaning the whole render

**Asset bundle section**:
A titled group of composition types on the cricket grouping page (Match results, Stats & performances, Fixtures ladder & rosters). Configured in `src/constants/cricketAssetBundleSections.ts`.
_Avoid_: Flat asset table (legacy layout)

**Bundle health**:
Error status chip on download breakdown rails (grouping category view and render overview). Replaces the older “Bundle errors” copy. Pack roll-up uses `metrics.summary.totalErrors`; grouping uses per-category `hasErrors`.
_Avoid_: Confusing pack roll-up with a single grade’s health

**Download breakdown**:
Counts of downloads, videos, images, and writeups for the active grouping, shown in the left rail (desktop) or stat strip (mobile).
_Avoid_: Bundle health (errors only)

**Request a rerender** (grouping):
User request to re-run content for the current render + grouping category. Entry point lives under bundle health in `CategoryDownloadsStats` / `GroupingRerenderActions`, not the page hero.
_Avoid_: Writeup regeneration; single-asset force rerender

**Request a rerender** (pack):
Same composable on the render overview (`RenderDownloadsStats` / `RenderRerenderActions`) for the full pack, without grouping in notes. Distinct from Press Box **Request a Review**.
_Avoid_: Submitting pack rerender when only one grade is wrong (use grouping scope)

**Team Rosters**:
Display name for `CricketRoster` on club accounts; appears as a normal row in the upcoming bundle section when entitled.
_Avoid_: Separate roster CTA row

Canonical cross-repo copy and layout notes: home [glossary/repos/hub.md](../../home/glossary/repos/hub.md), [render-view](../../home/knowledge/repos/hub/render-view.md), and [grouping-category-view](../../home/knowledge/repos/hub/grouping-category-view.md).
