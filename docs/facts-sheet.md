# Facts sheet: WhatsApp, Meta and Indian regulation

Seen on: 2026-12-06. Method: public web only; queries used generic WhatsApp/Meta/India words only.
Note: pib.gov.in, dot.gov.in and meity.gov.in returned HTTP 403 to our fetcher, so those pages were NOT opened by us. They are listed only as "could not open" (see the last section). Facts G and H therefore rest on secondary sources plus search-result summaries of the official pages.

## Where our assumptions were wrong or need different wording

- A. Right (4 linked devices plus the phone). Say "up to four linked devices", not "five devices".
- B. Partly right. WhatsApp's own multi-agent help page shows "up to 10 devices" for Meta Verified or Meta One subscribers, and says that premium version "may not be available to you yet". A published price for WhatsApp Business in India exists only in 2024 press coverage (from about Rs 639 a month). No current official price page was found. Do not print a price.
- C. Needs different wording. WhatsApp's help page gives two timings: logged out if the phone is unused "over 14 days", and a companion-device inactivity timing of 30 days on the same page. Say "if the main phone stays unused for about two weeks".
- E. The pricing model has moved on. Service replies are no longer fully free. Since 1 October 2026 there is a free tier of 1,000 service messages per business number per month, then a per-message charge. Do not print "customer replies are free".
- F. Matters most. The Groups API exists, but it does NOT let a business join ordinary customer groups. Max 8 participants, invite-link only, not available on WhatsApp Business app numbers. See F.
- G. The "log out every 6 hours" rule was reported as dropped in April 2026 (replaced by risk-based logout). Sources conflict. Deadline is now reported as 31 December 2026, not Feb/Mar 2026.
- H. 13 May 2027 holds for the main duties (secondary sources). A January 2026 proposal to cut it to 12 months was reported as not notified as of late October 2026. Consent-manager rule (Rule 4) is 13 November 2026.
- I. Groups are NOT included in coexistence (confirmed on Meta's developer page).
- J. Confirmed: the brand rules bar "WhatsApp" in product names, domains and implied partnership.

---

## A. Linked devices on the WhatsApp Business app

- **What is true:** One WhatsApp Business app account can be used on the phone plus up to four linked devices.
- **Source:** WhatsApp Help Center, "About linked devices on the WhatsApp Business app" https://faq.whatsapp.com/647349420360876 (primary; English text retrieved via the same page with lang=en).
- **Supporting words:** "You can use up to four linked devices and one phone at a time."
- **Seen on:** 2026-12-06.
- **Confidence:** high. Matches Meta's coexistence developer page ("up to four companion clients").
- **Caveats:** The English text was read through a fetch tool summary of the page (the first fetch returned Gujarati text); re-read it by eye before printing.

## B. Paid option for more devices (Meta Verified)

- **What is true:** WhatsApp's help page says the device limit depends on the plan, with "up to 10 devices" for Meta Verified or Meta One subscribers. In India, Meta Verified for WhatsApp Business was announced in September 2024 (secondary). No current published Indian price on an official WhatsApp page was found.
- **Source:** WhatsApp Help Center, "About multi-agent" https://faq.whatsapp.com/395911122612120/?cms_platform=android (primary). Secondary: TechCrunch, 12 Sep 2024, https://techcrunch.com/2024/09/12/whatsapp-brings-meta-verified-customized-messages-to-small-businesses-in-india (secondary, 2024). Meta's own July 2024 India post covered Facebook and Instagram plans (from Rs 639 a month) and says WhatsApp is sold separately: https://about.fb.com/news/2024/07/launching-meta-verified-subscription-plans-for-businesses-on-instagram-and-facebook-in-india/ (primary, but not about WhatsApp price).
- **Supporting words:** "Connect up to 10 devices to your account". Also "may not be available to you yet".
- **Seen on:** 2026-12-06.
- **Confidence:** medium for the 10-device limit; low for India availability and price today.
- **Caveats:** The help page does not list countries. The product name on the page is "Meta Verified or Meta One" (a newer name than "Meta Verified for Business"). One report says a lapsed subscription leaves only the four most recently active devices (search summary, not opened). Do not print a price.

## C. Linked devices logged out after phone inactivity

- **What is true:** WhatsApp's help page says linked devices log out if the main phone is unused for over 14 days. The same page also mentions a 30-day inactivity disconnect, so the two timings need care.
- **Source:** https://faq.whatsapp.com/647349420360876/?cms_platform=android&lang=en (primary). Meta coexistence page https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users (primary) mentions primary inactive "approximately 14 days" and companion device "approximately 30 days".
- **Supporting words:** "will log out if your phone is unused for over 14 days"
- **Seen on:** 2026-12-06.
- **Confidence:** medium-high. The 14 days is stated twice; the 30 days likely refers to a companion device that has not been used.
- **Caveats:** Write "about two weeks". Do not say 14 days is the only rule.

## D. Bulk, automated messaging and unofficial apps

- **What is true:** WhatsApp says its products are not meant for bulk or automated messaging, and linking to unofficial WhatsApp apps breaks its Terms and can get an account banned.
- **Sources (all primary):**
  1. WhatsApp Help Center, "Unauthorized use of automated or bulk messaging on WhatsApp" https://faq.whatsapp.com/general/security-and-privacy/unauthorized-use-of-automated-or-bulk-messaging-on-whatsapp/?lang=en
  2. WhatsApp Help Center, "About unofficial WhatsApp apps" https://faq.whatsapp.com/1217634902127718/?lang=en
  3. WhatsApp Terms of Service https://www.whatsapp.com/legal/terms-of-service?lang=en (Acceptable Use of Our Services)
  4. Temporary bans page https://faq.whatsapp.com/1848531392146538/?lang=en
- **Supporting words:** (1) "Our products are not intended for bulk or automated messaging". (2) "linking your WhatsApp account to unofficial versions of WhatsApp violates our Terms of Service." (3) Terms list "bulk messaging, auto-messaging, auto-dialing, and the like" as impermissible.
- **Seen on:** 2026-12-06.
- **Confidence:** high for the quotes; medium for exact section numbering in the Terms.
- **Caveats:** The Terms do not name unofficial apps; the help page does. The bulk page says "receiving many messages at once will not result in an account ban", and bans may come from "machine-learning classifiers". Do not claim a specific tool or product "will" be banned. The same Terms also bar creating accounts "through unauthorized or automated means". Quotes in (3) were read via a fetch summary; verify wording on the live page.

## E. Official Cloud API pricing and India rates

- **What is true:** Since 1 July 2025 businesses pay per delivered message, by category (marketing, utility, authentication) and recipient country. Each business number gets 1,000 free service (customer-initiated reply) messages a month; Meta charges from the 1,001st, starting 1 October 2026. Click-to-WhatsApp ad conversations get a free window of up to 7 days.
- **Source:** Meta for Developers, "Pricing on the WhatsApp Business Platform" https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing (primary). Rate lookup page: https://whatsappbusiness.com/products/platform-pricing/ (primary, values load only after choosing market and currency; not readable by us).
- **Supporting words:** "Businesses are only charged when a message is delivered." and "Meta charges as of the 1,001st service message per month".
- **Seen on:** 2026-12-06.
- **Confidence:** high for the model and the service-message change; LOW for India rate values.
- **India rates (secondary only):** MyOperator blog (updated 25 Nov 2026) https://myoperator.com/blog/whatsapp-business-api-pricing-india-2026 gives Rs 0.8631 marketing, Rs 0.115 utility, Rs 0.115 authentication per message. Not checked against Meta's CSV/PDF. Sources found elsewhere give differing figures (Rs 0.13 utility etc.), probably older or provider-added.
- **Rate card date:** Meta's page says current rate cards are effective 1 October 2026, and a new INR rate card takes effect 1 January 2027.
- **Caveats:** Do not print rupee figures without opening Meta's INR rate file. One page on whatsappbusiness.com still says service messages are not charged; it conflicts with the developer page (the developer page is newer and more detailed). Meta Business Agent messages are a fifth category. Business solution providers add their own fees on top.

## F. Official API and ordinary WhatsApp groups

- **What is true:** There is a Groups API, but it is for groups the business creates through the API: invite-only, max 8 participants, up to 10,000 groups per business number, only one Cloud API business per group. It is open to businesses with an Official Business Account. It is NOT available for WhatsApp Business app numbers. Meta's page does not describe any way for the API to join an ordinary customer group that already exists.
- **Source:** Meta for Developers, "Groups API" https://developers.facebook.com/documentation/business-messaging/whatsapp/groups/ and .md version https://developers.facebook.com/documentation/business-messaging/whatsapp/groups.md (primary).
- **Supporting words:** "The Groups API is now open to all businesses with an Official Business Account (OBA)." / "Max group participants: 8." / "Groups are an invite-only experience where participants join using a group invite link you send them."
- **Seen on:** 2026-12-06.
- **Confidence:** high on eligibility, 8-participant cap, invite-only; medium on "cannot join existing groups" (this is an absence in the docs, not an explicit statement).
- **Caveats:** Not stated: whether groups must be created through the API (the docs describe only creating). A developer community thread titled "Groups API caps at 8 participants: no official path for community groups" (https://developers.facebook.com/community/threads/1084199161066371/, user post, not Meta's statement) says the same. Unsupported: calling, disappearing, view-once, authentication, commerce and interactive messages; message edit and delete. Pricing is per message. Safe wording: "The official API only supports small invite-only groups (up to 8 people) that the business creates. It cannot be added into your existing customer groups." Even that should say "as of December 2026".

## G. India SIM-binding direction (DoT)

- **What is true (reported):** DoT issued directions on 28 November 2025 telling messaging apps that use Indian mobile numbers to stay continuously linked to the SIM in the device, with 90 days to comply and a compliance report in 120 days. Web versions were to log out periodically (first reported as at most every six hours, QR re-link). Deadline was later reported extended to 31 December 2026, and the fixed six-hour logout was reported replaced by risk-based logout. Latest reports (Dec 2026) say apps may stop working without the SIM from 1 January 2027.
- **Official source (NOT opened by us; 403):** PIB press release 1 Dec 2025 https://www.pib.gov.in/PressReleasePage.aspx?PRID=2197146&reg=3&lang=1 and DoT PDF https://www.dot.gov.in/static/uploads/2025/12/4599a9925468a2648d43e3ff724e7f0c.pdf. A search summary of the PIB release gave: directions issued 28 Nov 2025, web logout "no later than every 6 hours".
- **Secondary sources (opened):**
  1. Business Today, 29 Nov 2025 https://www.businesstoday.in/india/story/govt-mandates-90-day-deadline-for-whatsapp-signal-others-to-enforce-sim-device-binding-504292-2025-11-29 (secondary): 90-day implementation, 120-day report, web/app logout at least every six hours.
  2. Inc42, 2 Apr 2026 https://inc42.com/buzz/govt-extends-deadline-for-sim-binding-compliance-to-dec-31/ (secondary): deadline extended to 31 Dec; six-hour logout dropped in favour of AI risk analysis.
  3. Deccan Chronicle, 4 Dec 2026 https://www.deccanchronicle.com/amp/technology/sim-binding-from-january-1-what-will-change-for-whatsapp-telegram-users-2010718 (secondary): deadline 31 Dec 2026, effect from 1 Jan 2027; still describes six-hour web logout. Also News On Air (public broadcaster), 1 Dec 2025 https://www.newsonair.gov.in/dot-mandates-sim-binding-for-messaging-apps-to-curb-digital-fraud (secondary-ish).
- **Supporting words:** "continuously linked to the SIM card installed in the device" (News On Air, secondary).
- **Seen on:** 2026-12-06.
- **Confidence:** medium. Direction and 28 Nov 2025 date are consistent across sources; the web-logout detail and current enforcement conflict between sources.
- **Caveats:** Sources disagree on the six-hour logout (Inc42 April 2026: dropped; Deccan Chronicle Dec 2026: still six hours). The article calls the rules something the government "is set to" make mandatory, so enforcement status after 31 Dec 2026 is unknown. Print only: "India's telecom department has told messaging apps to tie accounts to the SIM in the phone, with a compliance date reported as 31 December 2026." Do not state the web logout interval as settled.

## H. India's DPDP Act and Rules: main duties date

- **What is true:** The DPDP Rules were notified on 14 November 2025. The main duties on businesses (data fiduciaries) apply 18 months later: 13 May 2027 per secondary sources. The Consent Manager rule (Rule 4) applies from 13 November 2026.
- **Official source (NOT opened by us; 403):** PIB https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014&reg=3&lang=1 (a search summary says it describes an 18-month phased timeline). The PIB-hosted explainer PDF https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf opened but was unreadable text.
- **Secondary sources:** CorpBridge DPDP updates https://corpbridge.in/compliance/dpdp-updates (secondary; lists "Main DPDPA duties apply" for Rules 3, 5-16, 22, 23 on 13 May 2027; Rule 4 on 13 Nov 2026; says a 12-month proposal was not notified as of 26 Oct 2026). YourStory https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months (secondary; notified 14 Nov 2025, staggered rollout, no exact date given). Proposal to cut to 12 months: Business Standard 22 Jan 2026 https://www.business-standard.com/technology/tech-news/meity-may-cut-compliance-timeline-for-key-dpdp-rules-to-12-months-126012201293_1.html (could not open; headline seen in search).
- **Supporting words:** none from an official page (not opened).
- **Seen on:** 2026-12-06.
- **Confidence:** medium. Multiple sources agree on 13 May 2027, but the Gazette text was not read; the 12-month proposal could still change it.
- **Caveats:** Say "from mid-May 2027 (18 months after the Rules were notified in November 2025)". Verify Rule 1 in the Gazette before printing an exact date. Do not say "13 May" is law-confirmed.

## I. Coexistence (WhatsApp Business app plus API on the same number)

- **What is true:** Meta supports using one number on both the WhatsApp Business app and the Cloud API ("coexistence"). Group chats are NOT supported: "Group chats will not be synchronized." Other items not supported: calls, broadcast lists (disabled), business tools such as catalog, Channels, disappearing and view-once messages. Throughput is fixed at 20 messages per second. Business app version 2.24.17 or higher is required, and onboarding goes through a Solution Partner or Tech Provider.
- **Source:** Meta for Developers, "Onboarding WhatsApp Business app users (coexistence)" https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users (primary).
- **Supporting words:** "Group chats will not be synchronized."
- **Seen on:** 2026-12-06.
- **Confidence:** high on limits; medium on India availability.
- **Caveats:** Meta's page lists no countries. India availability rests on vendor pages (HighLevel changelog "WhatsApp Coexistence Live in India", MSG91, Infobip, all secondary), plus reports of a global rollout excluding a few countries. Linked devices: up to four companion clients, except WhatsApp for Windows and WearOS; onboarding unlinks existing companions. Message history sync is the most recent 6 months. One vendor says groups "still work normally" in the app itself; that conflicts with the "not synchronized" wording only on whether API sees them, so write "groups stay in the app only".

## J. WhatsApp brand rules for other companies

- **What is true:** Other companies may not use WhatsApp or similar words in a product or service name, company or account name, or a domain, may not alter the logo, and may not imply partnership, sponsorship or endorsement.
- **Source:** WhatsApp Brand Guidelines (Meta brand resources) https://www.meta.com/brand/resources/whatsapp/whatsapp-brand/ (primary; whatsappbrand.com and about.meta.com redirect here).
- **Supporting words:** "implies partnership, sponsorship, or endorsement by WhatsApp"; "DON'T use the WhatsApp trademark, or anything similar, as, or as part of, a second level domain name".
- **Seen on:** 2026-12-06.
- **Confidence:** high on the rules, medium on exact quote wording (read through a fetch summary).
- **Caveats:** Use only official logos from the brand page, unmodified, and WhatsApp must not be the most prominent element. Safe pattern: describe compatibility in plain text ("works with WhatsApp") and add a no-affiliation line. Have a lawyer check phrasing; this sheet is not legal advice.

---

## Could not confirm

- Official PIB / DoT / MeitY pages (G, H): fetches returned HTTP 403 (PIB 2197146, PIB 2190014, DoT PDFs, MeitY PDF). Tried web search restricted to those domains; only search summaries were available. A human should open these in a browser.
- Current official Indian price for Meta Verified on WhatsApp Business: only 2024 press coverage. The WhatsApp help page for Meta Verified eligibility (faq.whatsapp.com/1208442053259247) returned "Page not found".
- India's INR rate values from Meta's own rate card (E): the CSV/PDF links were not exposed to the fetcher. Only a secondary blog (updated 25 Nov 2026) gives numbers.
- Whether the six-hour web logout is in force (G) and whether the 31 Dec 2026 date has held or been extended again.
- Final text of DPDP Rule 1 (commencement) and whether the 12-month proposal was ever notified (H).
- Whether the Groups API can ever join pre-existing groups: Meta's docs are silent; not an explicit denial.
- Coexistence country list in India (I): no Meta page found that lists countries.
- WhatsApp Business Platform terms text on unofficial tools (D): the business-terms page was a navigation shell; only the consumer Terms and Help Center pages were read.
