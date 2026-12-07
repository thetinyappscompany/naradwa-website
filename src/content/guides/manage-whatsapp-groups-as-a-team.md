---
title: Managing customer WhatsApp groups as a team
question: How do you manage customer WhatsApp groups as a team?
description: How a team can answer and look after its customer WhatsApp groups together, where each group lives today, and which routes keep the groups you already have.
answer: On the WhatsApp Business app your groups work as they always have, but every linked device sees every group, so two people can answer the same message. As of December 2026 the official API cannot be added into existing customer groups, so a team that must share them can use a shared inbox that gives each group chat one owner.
lastReviewed: 2026-12-07
order: 4
sources:
  - label: 'WhatsApp Help Center: About linked devices on the WhatsApp Business app'
    url: https://faq.whatsapp.com/647349420360876/?cms_platform=android&lang=en
    seen: 2026-12-06
  - label: 'Meta for Developers: Groups API'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/groups/
    seen: 2026-12-06
  - label: 'Meta for Developers: Onboarding WhatsApp Business app users (coexistence)'
    url: https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
    seen: 2026-12-06
---

In many firms the real customer work happens in groups: one group per dealer, per site or per client, with the customer's owner and accountant in it. A team head then has two questions. Who answers each group, and how does anyone know it was answered?

The answer depends on where your groups live today.

## Groups on the office phone and its linked devices

Your groups work here as they always have. The phone and up to four linked devices can work the number together, and each linked device shows the same chats as the phone. So everyone sees every group, and two people can answer the same customer message. [How several people can use one WhatsApp Business number](/guides/whatsapp-business-multiple-users/) covers the device limit itself.

## Groups on your staff's own phones

When a salesperson is in a customer's group on their own phone and answers from there, the office cannot tell that the group was answered. And when that salesperson leaves, the customer history leaves with the phone. [What happens to customer chats when an employee leaves](/guides/employee-leaves-whatsapp-chats/) goes through that day step by step.

A simple habit helps on any route: keep a company number in every customer group, so the company is always in the conversation, whoever handles it.

## Groups on the official API

Meta's WhatsApp Business Platform, often called the official API, does not carry the groups you already have. As of December 2026, the official API supports only small invite-only groups (up to 8 people) that the business creates. It cannot be added into your existing customer groups.

Meta also lets one number run on both the Business app and the API. On that route its page says "Group chats will not be synchronized", so your groups stay in the app only. [The Business app, the official API and a shared inbox compared](/guides/whatsapp-app-vs-api-vs-shared-inbox/) covers the rest of that route.

## The routes side by side

This table sets each place your groups can live against what a team needs from them.

| What matters | Office phone and linked devices | Staff's own phones | Official API | Shared inbox on a linked device |
|---|---|---|---|---|
| Your existing customer groups | All of them | The ones each person is in | As of December 2026, the official API cannot be added into existing customer groups | All of them |
| Who sees each group | Every device sees every group | Only that person, in your team | Set in the tool | Set in the tool |
| When a salesperson leaves | The groups stay on the office phone | The customer history leaves with the phone | Set in the tool | The groups stay in the inbox |
| The catch | Two people can answer the same message | The office cannot tell a group was answered | No existing customer groups | The phone must stay on |

## Where NaradWa fits

NaradWa is a shared inbox of the last kind. Every WhatsApp group your numbers are in becomes a chat in the team inbox, with one owner, a status and a waiting clock like any other chat. A group that two of your numbers are in shows once, and Reply as lets you choose which number answers. When someone joins or leaves the group, a line in the chat says so.

To change a group's members, name or invite link from NaradWa, your number must be an admin of that group. So when you start a new customer group, make your company number one of its admins. The page on [running customer groups in NaradWa](/whatsapp-group-management/) shows each of these, and [how NaradWa connects to WhatsApp](/how-naradwa-connects/) explains the link that makes it work.
