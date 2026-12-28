---
title: WhatsApp Business app vs API vs shared inbox
question: 'WhatsApp Business app, the official API, or a shared inbox: which fits your team?'
description: How the WhatsApp Business app, the official API and a shared inbox differ on people, customer groups and per-message charges, so you can pick one.
answer: The WhatsApp Business app fits one person or a small team, on one phone and up to four linked devices. The official API fits software that sends messages, with per-message charges, and as of December 2026 cannot be added into existing customer groups; a shared inbox fits a team answering customers, groups included, on its existing number.
published: 2026-12-06
lastReviewed: 2026-12-06
order: 3
listed:
  heading: 'The Business app, the WhatsApp Business Platform, or a shared inbox: which fits your team?'
  line: How the three routes differ on people, customer groups and per-message charges, so you can pick one.
sources:
  - label: 'WhatsApp Help Center: About linked devices on the WhatsApp Business app'
    url: https://faq.whatsapp.com/647349420360876/?cms_platform=android&lang=en
    seen: 2026-12-06
  - label: 'Meta for Developers: Pricing on the WhatsApp Business Platform'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
    seen: 2026-12-06
  - label: 'Meta for Developers: Groups API'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/groups/
    seen: 2026-12-06
  - label: 'Meta for Developers: Onboarding WhatsApp Business app users (coexistence)'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
    seen: 2026-12-06
  - label: 'WhatsApp Help Center: Unauthorized use of automated messaging'
    url: https://faq.whatsapp.com/general/security-and-privacy/unauthorized-use-of-automated-or-bulk-messaging-on-whatsapp/?lang=en
    seen: 2026-12-06
---

These three get mixed up because all three put your business on WhatsApp. They differ on three things that matter to a team: how many people can reply, what happens to your customer groups, and whether WhatsApp charges you per message.

## The WhatsApp Business app

This is the app on the office phone. It is where most businesses start, and for one person it is all you need.

A team can share it by linking other devices, such as laptops with WhatsApp Web open. WhatsApp's help page says: "You can use up to four linked devices and one phone at a time." Every linked device shows the same chats as the phone, and all of them log out if the main phone stays unused for about two weeks. Your groups work as they always have.

## The official API

Meta's WhatsApp Business Platform, usually called the official API, is made for software. A business does not open it on a phone. It uses a provider's tool, or its own software, to send and receive messages.

What changes:

- **You pay per message.** Since 1 July 2025, businesses pay per delivered message, by type of message (marketing, utility, authentication) and by the customer's country. Meta's page says: "Businesses are only charged when a message is delivered."
- **Replies are free only up to a point.** Each business number gets 1,000 free service messages a month, which are replies to customers who wrote first. From 1 October 2026, Meta charges from the 1,001st.
- **The provider adds its own fees** on top of Meta's.
- **Your customer groups do not come across.** As of December 2026, the official API supports only small invite-only groups (up to 8 people) that the business creates. It cannot be added into your existing customer groups.

Meta also lets one number run on both the Business app and the API, which it calls coexistence. On that route its page says "Group chats will not be synchronized", so your groups stay in the app only, and broadcast lists are switched off.

## A shared inbox on your existing number

A shared inbox of this kind links your number the way WhatsApp Web is linked, using one of the four linked-device places. The whole team then works the number from their own logins, and the tool decides who sees and answers which chat.

You keep your number, your chats and your groups, and WhatsApp charges no per-message fee on this route. The phone that owns the number must stay switched on and open WhatsApp from time to time.

There is a risk to weigh as well. A shared inbox linked the way WhatsApp Web is linked is an unofficial connection, not the official route. WhatsApp can restrict any number that sends bulk or automated messages, with any tool. Read [how NaradWa connects to WhatsApp](/how-naradwa-connects/) for the full picture before you choose this route.

## The three side by side

This table compares the three routes on people, groups, charges and the main catch.

| What matters | WhatsApp Business app | Official API | Shared inbox on a linked device |
|---|---|---|---|
| Who can reply at the same time | The phone and up to four linked devices | Each person with a login on the tool | Each person with a login |
| Your existing customer groups | All of them | As of December 2026, the official API cannot be added into existing customer groups | All of them |
| Charges from WhatsApp per message | None | Per delivered message, after 1,000 free service messages a month | None |
| Who sees which chat | Every device sees every chat | Set in the tool | Set in the tool |
| The main catch | Five screens at most | Fees, and as of December 2026 no existing customer groups | The phone must stay on |
| Best for | One person or a small team | Software that sends messages for you | A team answering customers |

## Which fits your team

- **Two or three people, one number, few groups:** stay on the Business app and link devices.
- **You need software to send order updates or reminders, and groups do not matter:** look at the official API.
- **A sales or service team that must answer customers and customer groups on the number they already know:** a shared inbox is the closer fit.

Two more guides go deeper: [how several people can use one WhatsApp Business number](/guides/whatsapp-business-multiple-users/), and [what to do when you need more than four linked devices](/guides/whatsapp-business-more-than-4-devices/).

## Where NaradWa fits

NaradWa is a shared inbox on your existing number. You link it by scanning a QR code, and your team works from their own laptop or phone. Every chat has one owner, and customer groups work too, including a group that several of your numbers are in.

NaradWa is not the official WhatsApp Business API. It has no approved message templates, and it is not built for sending to thousands of people. Its own automatic messages are paced, limited per day and quiet at night.
