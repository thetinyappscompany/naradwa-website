# NaradWa website: go-live list

Written on 28 December 2026, for the founder.

The website is built. It is **not public yet**. This page lists what is left before it can be.

- `- [ ]` means still to do. `- [x]` means done.
- Each line starts with who does it: **Founder**, **Developer** or **Lawyer**.

## 1. What we need before going live

### Sales and company details

- [x] **Founder:** give the sales WhatsApp number. It is in the site. *Why: without it the main button reaches nobody.*
- [ ] **Founder:** tap "Chat on WhatsApp" and "Book a demo" once on your phone, and see that both reach the right number. The India code 91 was added by us. *Why: a wrong digit loses every enquiry.*
- [ ] **Founder:** decide who answers that number, and in which hours. *Why: a visitor who gets no reply does not come back.*
- [ ] **Founder:** say whether the sales number is linked to NaradWa. The site says nothing about this until you confirm. *Why: if it is linked, the chat itself can be the demo.*
- [x] **Founder:** give a company email address: connect@naradwa.com. It is in the site.
- [ ] **Founder:** make sure the mailbox connect@naradwa.com exists and someone reads it. *Why: a message to a mailbox that does not exist is lost.*
- [x] **Founder:** give a company phone number. It is the sales number.
- [ ] **Founder:** give the company's full legal name and office address. The site now says "The Tiny Apps Company"; check that this is right. There is no GST number, so the site shows none. *Why: buyers and the lawyer look for these.*
- [x] **Founder:** give your support hours: Monday to Friday, 11 am to 6 pm.
- [ ] **Founder:** say which of these are true: where customer data is kept, made in India. Each line stays hidden until you confirm it. *Why: the site must not claim what is not true.*

### Your story

- [ ] **Founder:** give your name, a photo and a short note on why you built NaradWa. We can draft the note after a short talk. *Why: with no customer reviews yet, you are the proof.*
- [ ] **Developer:** put the photo in the website's `public` folder and set its address in the settings. *Why: the photo will not show without this.*

### Domain, accounts and reviews

- [x] **Founder:** buy the domain naradwa.com. It is bought. It does not point at the website yet.
- [x] **Founder:** allow us to download the two fonts (letter styles). Done on 6 December.
- [ ] **Founder:** open a Vercel account on a paid plan. See section 6. *Why: the site cannot go public without it.*
- [ ] **Founder:** give access to Google Search Console and Bing Webmaster Tools (free tools from Google and Microsoft to get the site found). *Why: the developer sends them the list of pages.*
- [ ] **Founder:** if the company already pays for a keyword tool (shows what people search for), share it. If not, skip this. *Why: it only helps to improve page titles.*
- [ ] **Lawyer:** read the Privacy page, the Terms page and the "How NaradWa connects" page. We call the last one the honest page: it says NaradWa is not the official WhatsApp route and that WhatsApp can restrict a number. *Why: these carry the legal risk.*
- [ ] **Lawyer:** note two new sentences on the Privacy page: one on hiding and erasing chats, one on half-written replies. *Why: they describe how customer data is kept.*
- [ ] **Lawyer:** the Privacy page names no person for data complaints; it gives the company email. Say if the law needs a name. *Why: the founder has nobody specific for this.*
- [ ] **Lawyer:** confirm the line on law and courts: the laws of India, courts in Surat. *Why: the city is the founder's choice; a lawyer should agree.*
- [ ] **Founder and lawyer:** confirm the one line the site now uses on bulk sending: "NaradWa is for conversations with people who wrote to you or asked to hear from you. It is not for cold bulk messaging." NaradWa can send one message to many chosen customers, or to up to 25 groups, and it does not check who is on the list. *Why: the words must match what you sell and what the lawyer accepts.*
- [ ] **Lawyer:** note that the Privacy page names a news page, CorpBridge, as the source of the data law dates. *Why: it is not the government's own page, which we could not open.*
- [ ] **Developer:** after the lawyer has read both pages, change `legalReviewed` to `true` in `src/site.config.ts`. Only this switch takes the "Draft for legal review" box away. Filling the blanks does not. *Why: the box is the only warning that the words are not checked.*
- [ ] **Developer:** if the lawyer changes any words, change the date on that page too. Both pages now say 30 December 2026. *Why: the date must be the day the words last changed.*

### The product must match the website

- [ ] **Founder:** confirm that new customers really get NaradWa version 0.16.0. *Why: the site describes 0.16.0. If customers get an older version, some lines promise things they do not have. The developer can then take those lines out.*
- [ ] **Founder:** confirm this wording: connections work only when ERPNext, CRM or Helpdesk run on the same set-up as NaradWa. Otherwise the site asks the buyer to talk to us. *Why: a buyer with their own ERPNext will ask.*

### Words and pictures

- [ ] **Founder:** read every page and approve the words. *Why: nothing goes public without your yes.*
- [ ] **Founder:** look at the product pictures. They are still frames from the intro video, with made-up people. They show the app's own rupee sign, though the site's text writes "Rs". *Why: buyers will treat them as the real app.*
- [ ] **Developer:** at the next retake, tidy two small flaws: two tiny leftover marks at the top of the chat list picture, and "+ Link a record" slightly cut in the group reply picture. *Why: small, but visible to a careful eye.*
- [ ] **Developer:** before any retake, add the new clicks to `scripts/shots.mjs` (the file that takes the pictures). *Why: run as it is, it overwrites the new pictures with wrong ones.*
- [x] **Founder:** give the new logo and green colour. The website uses them.
- [ ] **Founder:** keep a safe copy of the logo kit. It is in the `logo-kit` folder of the main website folder and is **not** saved in the code history. *Why: if this computer fails, it is lost.*

## 2. Three cautions that stop go-live

- [ ] **Lawyer (trademark):** give a view on the name "NaradWa". Meta, which owns WhatsApp, warns against names and domains built on "WhatsApp" or a short form of it. Our plan was to get this view before buying the domain. The domain is now bought, so please get the view **before the site goes public**. *Why: a name dispute later is costly.*
- [ ] **Developer and lawyer:** check India's SIM-binding rule again in January 2027. This rule ties a chat app to the SIM in the phone. News reports gave 31 December 2026 as the date. Its effect on linked devices (the way NaradWa connects) is not clear. Update the honest page and its date. *Why: it may affect how NaradWa works.*
- [ ] **Founder:** finish the licence check of the engine (the software inside NaradWa that talks to WhatsApp). *Why: this was already pending before selling.*

## 3. What the automatic go-live check says today

The developer ran `npm run golive` on 30 December. It lists settings that are still blank. It said:

```
address
founder.name
founder.photo
founder.note
analytics.clarityId
legalReviewed: false
```

It ends with a "not ready" result while anything is listed. `analytics.clarityId` is the Microsoft Clarity project ID. `legalReviewed: false` means the lawyer has not finished.

It cannot see everything. It does not know if an outside fact has changed (section 4) or if you have approved the words.

- [ ] **Developer:** fill all of the above, then run `npm run golive` again. It should say "Ready to go live". *Why: a blank in square brackets must never go public.*
- [ ] **Developer:** run `npm run verify` (all tests) and `npm run budget` (speed test) on the final version. *Why: every late change can break something.*
- [ ] **Developer:** set the `published` date of each guide to the real day of publishing. The guides now carry the days they were written, 6 and 7 December. *Why: Google reads this date.*

## 4. Outside facts to check again on the day of publishing

These are facts about other companies and about law. They were read on 6 December (list in `docs/facts-sheet.md`) and they change. Change the page and its "last reviewed" date if a fact has moved.

- [ ] **Developer:** WhatsApp allows the phone plus four linked devices, and paid plans may allow more. *Why: two guides are built on this.*
- [ ] **Developer:** linked devices log out if the main phone is unused for about two weeks. *Why: we promise buyers only what WhatsApp says.*
- [ ] **Developer:** a linked device shows the same chats as the phone. This is how linking works; we have no quoted source for it. *Why: three guides lean on it.*
- [ ] **Developer:** open WhatsApp's help page and Terms and read the exact words on bulk and automated messages, including the Terms line we put in our own words and the "machine-learning classifiers" quote. *Why: a wrong quote is the worst mistake on this site.*
- [ ] **Developer:** Meta's charges on the official route (the WhatsApp Business Platform). Meta announced a new rupee price list from 1 January 2027. *Why: it may change what we can say.*
- [ ] **Developer:** "WhatsApp charges no per-message fee on this route." This rests on how linking works, not on an outside quote. *Why: it is a money claim.*
- [ ] **Developer:** the official route's group limit (groups it creates itself, up to 8 people) and that ordinary groups stay in the phone app. *Why: it is our main point on groups.*
- [ ] **Developer:** the SIM-binding news (see section 2). The note on the honest page still carries its own date, 6 December 2026, because nobody has checked the news again. Check it, then change the note and its date. *Why: reports disagreed, and the rule's date is close.*
- [ ] **Developer:** India's data protection date (mid-May 2027). Read the official page yourself; we could not open it. *Why: the Privacy page states it.*
- [ ] **Developer:** WhatsApp's brand rules, and that every source link still opens. *Why: a dead link looks careless.*

## 5. Counting visitors: Microsoft Clarity

You chose Microsoft Clarity on 30 December. It is built in but **switched off until we have your project ID**. It runs only on naradwa.com, never on a preview.

It shows recordings of visits, where people tap and how far they scroll. We run it **without cookies**, so no cookie pop-up is needed. The price of that: it cannot tell if two visits are by the same person, and each page counts as its own visit. What people type in the demo form is hidden from it.

- [ ] **Founder:** open a free project for naradwa.com at clarity.microsoft.com and send us the project ID (a short code, not a password). *Why: nothing is counted without it.*
- [ ] **Founder:** in that project, open Settings, then Setup, and turn cookies **off**. *Why: the site already refuses cookies; this makes sure of it, and the Privacy page promises it.*
- [ ] **Lawyer:** agree that recording visits without asking first is fine for visitors in India, and say what to do for visitors from Europe. *Why: Microsoft asks for consent for visitors from there, and shows less without it.*
- [ ] **Developer:** put the ID in `src/site.config.ts`, then on the live site check that visits arrive and that no cookie is set.

## 6. Where the website will be hosted

You chose **Vercel** on 30 December. When we checked on 6 December, its free plan was for personal use only, so a business site needs a paid plan.

- [x] **Founder:** agree to the hosting choice.
- [ ] **Developer:** check the plan and its terms again on the day, set up hosting, and point naradwa.com at it. *Why: terms change.*
- [ ] **Developer:** publish the normal build (the `dist` folder), never the test build (`dist-lab`). *Why: the test build has our trial pages.*
- [x] **Developer:** name the web host (Vercel) on the Privacy page, and say what it receives about visitors.
- [ ] **Developer:** set up the host's own files for security headers and for how long browsers keep pictures and fonts. They depend on the host, so they are not made yet. *Why: safer and faster repeat visits.*
- [ ] **Developer:** after it is live, send the list of pages to Google and Bing. *Why: so people can find the site.*
- [ ] **Developer:** keep the website's code private. The letter styles in use today are free to share, but the older history still holds the earlier ones, whose licence does not allow sharing. *Why: to stay within that licence.*
- [ ] **Founder:** note that the code history carries lines naming AI models as co-authors. Decide before anyone outside sees the history. *Why: it would be visible to them.*

## 7. One speed test on a real phone

- [ ] **Founder and developer:** open the private preview (only you can see it) on an ordinary Android phone, using mobile data. The main content should show within about 2.5 seconds, nothing should jump, and taps should respond at once. *Why: so far speed was tested only on a computer that imitates a slow phone.*

## 8. Where the built site differs from the approved design

Please read these and tick the ones you agree with. Say no to any line and we will change it.

### Look and build

- [ ] **Founder:** your own logo and a darker green replaced the designed logo and colour.
- [ ] **Founder:** the softer grey-green text is a little darker than designed, so it is easier to read.
- [ ] **Founder:** the whole look changed on 30 December, to the home and problems pages you approved: white and bright, green buttons, short pages, new letter styles (Anek Latin and Geist, both free to use).
- [ ] **Founder:** money is written "Rs", never with the rupee sign.
- [ ] **Founder:** if someone makes text very large on a small phone, a few drawings scroll sideways inside their own box. Nothing is hidden.
- [ ] **Founder:** product pictures are frames from the 0.16.0 intro video (two older ones remain), not all taken by the screenshot script.
- [ ] **Founder:** at double text size on a small phone, the two buttons fixed at the bottom grow tall and cover over a quarter of the screen. They still work and nothing is cut off. Keep, or ask us to stack or shrink them.

### What the site says

- [ ] **Founder:** the design was written for version 0.10.3. The site now describes 0.16.0.
- [ ] **Founder:** the answer on "official WhatsApp" drops the words "green tick", which are on our never-say list.
- [ ] **Founder:** the answer on who sees what says "Sales sees sales. Support sees support. The owner sees everything.", not the longer wording from the product document.
- [ ] **Founder and lawyer:** the honest page does **not** print WhatsApp's own line that linking to unofficial versions breaks its terms. It says plainly that NaradWa is an unofficial connection and that WhatsApp can restrict numbers. Please decide if this is enough.
- [ ] **Founder:** no page says any habit makes a number safe. So the guide title is now "Why does WhatsApp restrict numbers, and what can you do about it?", and the habits are said to lower the risk.
- [ ] **Founder:** the honest page's third habit now says "Send nothing to a cold list of numbers." It no longer suggests that bulk sending is fine for people who asked. WhatsApp's own line makes no such exception.
- [ ] **Founder:** some facts stand twice on a page on purpose. An approved answer is kept whole where its question is asked, even if a line on the same page says part of it.
- [ ] **Founder:** the About page now says "We had the office-phone problem ourselves" and "Our own team was the first to use NaradWa." Confirm both are true.
- [ ] **Founder:** the About page says WhatsApp can restrict any number that sends automated messages. The full answer on other pages says "bulk or automated". Tell us if you want the full words there too.
- [ ] **Founder:** the answer on a long break in service now promises only that messages come in after a **short** outage. After a long one, an admin may have to press "Try again".
- [ ] **Founder:** if you confirm where customer data is kept, Home will show that line near an answer that also speaks of data. Ask us to check the two together before it is switched on.

### Headings that differ from the plan

- [ ] **Founder:** service teams page: "Each client group is a chat with an owner."
- [ ] **Founder:** CA firms page: "Chase every client's papers from one inbox."
- [ ] **Founder:** logistics page: "Shipper questions, shared by your team."
- [ ] **Founder:** home page groups heading is split in two: "All your customer groups, organised." with the rest on the line below.

### Smaller points

- [ ] **Founder:** the Contact page shows email and phone only once, beside the demo form.
- [x] **Founder:** GST answered on 30 December: not registered, so the Pricing page says "We do not charge GST." If the company registers later, change that line the same day.
- [x] **Founder:** answered on 30 December: an early customer keeps today's price for one year after the free months, and yearly plans are not refunded. *The lawyer should read the no-refund line.*
- [ ] **Founder:** take the "join before launch" offer down on launch day (Home and Pricing).
- [ ] **Founder:** guides show "By the team at The Tiny Apps Company" until your name is added.
