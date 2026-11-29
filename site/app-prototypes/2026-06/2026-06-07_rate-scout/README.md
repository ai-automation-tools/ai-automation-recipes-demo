# Rate Scout

> Know exactly what to charge for brand sponsorships — before you negotiate.

**Date**: 2026-06-07
**Form factor**: web app
**Status**: Prototype

## What it is

Rate Scout is a sponsorship rate calculator and deal pipeline tracker for micro- and mid-tier content creators. Creators enter their platform, follower count, engagement rate, and content niche to get an instant, benchmark-grounded rate range for any deliverable (dedicated video, reel, newsletter slot, podcast mid-roll). A built-in deal tracker moves sponsorships from lead → negotiating → signed → paid, with a running revenue summary.

## Who it serves

Content creators with 5K–500K followers who receive brand outreach and aren't sure what to charge. They're leaving money on the table because they've never had a quick, credible reference point — and they don't have time to read three competing influencer pricing guides before replying to a brand email.

## Why it could be profitable

**Monetization model**: Freemium SaaS — free tier covers 1 platform + up to 5 active deals; Pro ($14/month or $99/year) unlocks all platforms, unlimited deals, exportable rate cards (PDF), and a custom rate card URL to share with brands.

The creator economy is currently valued at approximately $250 billion globally and is on track to reach $500 billion by 2027, growing at 26% annually. Micro-creators are the fastest-growing segment for brand partnerships — brands increasingly prefer niche audiences with strong engagement — yet the tooling lags far behind. Standard rate guides are static PDFs that go stale; Rate Scout provides a live, personalized calculator. At $14/month and a target of 5,000 paying creators, that's $70K MRR from a narrow, passionate audience with very high willingness to pay.

- https://stan.store/blog/creator-economy-trends-2026/ — creator economy size and growth projections
- https://influencermarketinghub.com/influencer-rates/ — platform-specific rate benchmarks for 2026

## Form factor & scope

Single-page web app, runs entirely in the browser. The prototype demonstrates two flows: (1) the Rate Calculator — enter platform/followers/niche/extras and get a rate range instantly — and (2) the Deal Pipeline — a status-column board showing existing deals with suggested vs. offered rates and a total-revenue summary.

## How to run it

1. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge).
2. On the **Calculator** tab: select a platform, enter follower count, pick a deliverable and niche, adjust engagement rate and any add-ons, then read the rate range.
3. On the **Pipeline** tab: review the preloaded sample deals and click any deal card to see its detail.

## What's in this prototype

- **Rate Calculator** — live formula driven by platform CPM benchmarks, niche multipliers, engagement bonuses, and add-on fees
- **Deal Pipeline board** — 6-status lane view (Lead → Negotiating → Signed → Delivered → Paid → Declined) with preloaded sample deals
- **Revenue summary bar** — counts signed + paid deals and totals expected revenue
- **Sample data** — 8 realistic deals across YouTube, Instagram, TikTok, newsletter, and podcast; 15 niches with CPM multipliers; 7 add-on pricing modifiers
- **Rate explanation panel** — shows the math behind each calculated rate

## Roadmap

- Exportable rate card (PDF) with creator branding
- Shareable rate card URL for brands
- Historical deal analytics (avg rate per platform, avg days to close)
- Rate alert emails when industry benchmarks shift
- Agency/manager multi-creator workspace

## Sources

- https://stan.store/blog/creator-economy-trends-2026/ — creator economy size ($250B → $500B) and platform trends
- https://influencermarketinghub.com/influencer-rates/ — influencer rate benchmarks by platform and follower tier, 2026
- https://afluencer.com/influencer-rates/ — CPM breakdowns by niche (finance 2.8×, gaming 0.9×, etc.)
- https://neoreach.com/creator-economy-trends-2026/ — micro-creator brand partnership growth trends
