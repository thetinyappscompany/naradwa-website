---
title: Many users on one WhatsApp Business number
question: How can several people use one WhatsApp Business number?
description: The four ways a team can share one WhatsApp Business number, what each one allows, and what to watch for. Checked against WhatsApp's own help pages.
answer: The WhatsApp Business app lets one phone and up to four linked devices use the same number at a time, which suits a small team. A bigger team needs the official API with a software tool on top, or a shared inbox that links the number once and gives each person their own login.
lastReviewed: 2026-12-06
order: 1
sources:
  - label: 'WhatsApp Help Center: About linked devices on the WhatsApp Business app'
    url: https://faq.whatsapp.com/647349420360876/?cms_platform=android&lang=en
    seen: 2026-12-06
  - label: 'Meta for Developers: Pricing on the WhatsApp Business Platform'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing
    seen: 2026-12-06
  - label: 'Meta for Developers: Onboarding WhatsApp Business app users (coexistence)'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
    seen: 2026-12-06
  - label: 'Meta for Developers: Groups API'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/groups/
    seen: 2026-12-06
---

Many businesses start the same way. One office phone, one WhatsApp Business number, and whoever has the phone replies. That works until three people need to answer customers at the same time. Here are the four ways a team can share one number, starting with the simplest.

## Way 1: pass the office phone around

One phone holds every chat. Whoever is at the desk picks it up and replies.

It costs nothing extra and needs no set-up. The trouble starts as the team grows. Only one person can type at a time. When the phone goes home with someone, the customers go with it. And when Ravi asks "did anyone send Mr Shah the LR copy?", the only way to know is to scroll.

## Way 2: link up to four devices to the phone

The WhatsApp Business app can link other devices, such as a laptop with WhatsApp Web open, to the same number. WhatsApp's help page puts the limit plainly: "You can use up to four linked devices and one phone at a time."

So five screens can work the number together. Three things to know before you rely on it:

- **Everyone sees every chat.** Each linked device shows the same list as the phone, so two people can answer the same customer, or each can think the other has it.
- **The phone must stay in use.** WhatsApp logs linked devices out if the main phone stays unused for about two weeks.
- **A sixth person has to wait.** Someone must give up their place first. If that is your problem, read [what to do when you need more than four linked devices](/guides/whatsapp-business-more-than-4-devices/).

## Way 3: the official API with a tool on top

Meta's WhatsApp Business Platform, often called the official API, is made for software rather than a phone. A business uses it through a provider's tool, and the tool gives each person in the team a login.

The costs work differently. Since 1 July 2025, businesses pay per delivered message, by type of message and by the customer's country. Each business number gets 1,000 free service messages a month, which are replies to customers who wrote first; from 1 October 2026 Meta charges from the 1,001st. The provider adds its own fees on top.

Groups are the other catch. Meta lets one number run on both the Business app and the API, but its own page says "Group chats will not be synchronized." Your customer groups stay in the app only. As of December 2026, the official API supports only small invite-only groups (up to 8 people) that the business creates, and it cannot be added into your existing customer groups.

## Way 4: a shared inbox on the number you already have

A shared inbox of this kind links your number once, the way WhatsApp Web is linked, and then lets the whole team work it from their own logins. It takes one of the four linked-device places, so the device limit stops deciding how big your team can be.

Your number, your chats and your groups stay as they are. The phone that owns the number must stay switched on and open WhatsApp from time to time, just as with WhatsApp Web. Some tools sold as shared inboxes use the official API instead, so ask any tool which route it uses.

## The four ways side by side

This table compares the four ways on the questions a team head usually asks first.

| What matters | Pass the phone | Linked devices | Official API with a tool | Shared inbox on a linked device |
|---|---|---|---|---|
| Who can reply at the same time | One person | The phone and up to four linked devices | Each person with a login | Each person with a login |
| Your existing customer groups | All of them, on one phone | All of them | Stay in the app only | All of them |
| Charges from WhatsApp per message | None | None | Per delivered message, after 1,000 free service messages a month | None |
| What to watch for | Only one person at a time | Logged out if the phone stays unused for about two weeks | The provider's fees, and groups | The phone must stay on and open WhatsApp from time to time |

## Where NaradWa fits

NaradWa is a shared inbox of the fourth kind. You link your number by scanning a QR code, the same way WhatsApp Web is linked, and your team works from their own laptop or phone. Every chat has one owner, and you can see who replied and when. Sales sees sales. Support sees support. The owner sees everything.

NaradWa is not the official WhatsApp Business API. It has no approved message templates, and WhatsApp charges no per-message fee on this route. Read [how NaradWa connects to WhatsApp](/how-naradwa-connects/) before you decide. And if one phone and four linked devices are enough for your team today, you may not need a tool at all yet.
