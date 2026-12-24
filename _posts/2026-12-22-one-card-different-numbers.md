---
title: "DPAN on Apple Devices"
date: 2026-12-22 12:00:00
category: wallet-pay
description: The same card gets a different number on each Apple device. I checked mine, and looked at how cards get added to several devices at once.
---

I'm going to study a [Visa case study](https://www.visa.com/vcom-assets/content/dam/visa/reimagine-visa/solutions/documents/apple-pay-case-study.pdf). It's about adding a card on an iPhone and getting it on the other devices all at once.

I was already curious about this. Wallet passes are identified by `passTypeIdentifier` and `serialNumber` together ([link](https://developer.apple.com/documentation/walletpasses/building-a-pass)), so I thought the number should be different even when the same card goes on several devices. (The case study doesn't cover this, but [Apple's doc](https://support.apple.com/guide/security/card-provisioning-security-overview-sec0f005981a/web) says nothing is copied from the original device, and a unique number is made and stored instead.)

---

## FPAN and DPAN

Before getting into the case, a little bit about the numbers. There are two kinds of card numbers here.

| | FPAN | DPAN |
| --- | --- | --- |
| Name | Funding PAN | Device PAN |
| What it is | The number on the real card | The number made for one device |
| Across devices | Same | Different |
| Stored in | Not stored on the device | The device's Secure Element (SE) |

PAN is Primary Account Number, which is just the card number. Apple calls the DPAN a **Device Account Number**.

I checked mine. It's the same Chase card, but the number on my iPhone and the one on my Mac are different (not my real numbers here).

<figure class="post-figure" style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start;">
  <img style="flex: 0.893 1 200px; min-width: 0; width: auto;" src="{{ '/assets/posts/one-card-different-numbers/iphone.png' | relative_url }}" alt="Apple Pay card number on an iPhone, ending in 5071, with the note that this number is unique to this device">
  <img style="flex: 1.242 1 278px; min-width: 0; width: auto;" src="{{ '/assets/posts/one-card-different-numbers/mac.png' | relative_url }}" alt="Card numbers on a Mac: the physical card ends in 1234 and Apple Pay ends in 6318">
</figure>

When a user pays, the store gets the DPAN and a one-time code, not the FPAN. The card network turns the DPAN back into the FPAN, and the bank approves it.

The fun part is, since the numbers are separate, the bank can block just the one on a lost iPhone. So the card still works on the Apple Watch or any other device it's on. I should try this sometime.

---

## Case

Honestly, there was not much in the [case](https://www.visa.com/vcom-assets/content/dam/visa/reimagine-visa/solutions/documents/apple-pay-case-study.pdf). Visa and Apple made it possible to add a card to all the devices on the same iCloud account at once, and it's mostly business stats on how much better things got with this seamless technology.

| | Results from Visa |
| --- | --- |
| Card spend | Up 19% |
| Cards added | Up 17% |
| Fraud | Down 10% |

I got curious about the technology and looked around more, but nothing really stood out. Then I found Apple's page on [Authorized Device Transfer](https://applepaypartners.apple.com/issuers/features/authorized-device-transfer). From iOS 27, users can move their cards to a new device by authenticating once on their current iPhone.

Even then, the number isn't moved, a new one is made. Once the bank approves, a new DPAN is created and tied to the new device's SE. The DPAN on the old device is only used to prove that the user really has that device, and the card stays there until it's removed.

I actually had this happen. I recently got my iPhone's logic board replaced because of a USB charging issue, and had to set it up again. My card was added back automatically, and the number was different from before.

---

## Setup

This is the technology for adding cards all at once.

- **Multi-Device Provisioning**: adds a new card to the user's other devices at the same time.
- **Card Continuity**: brings existing cards to a new device.

After a card is added, the iPhone shows a list of the other devices on the same iCloud account, already checked. The user taps Add once.

A Mac does the same.

<figure class="post-figure" style="max-width: 460px; margin-left: auto; margin-right: auto;">
  <img src="{{ '/assets/posts/one-card-different-numbers/devices.png' | relative_url }}" alt="Adding a Chase card on a Mac, with an iPad mini, an Apple Watch and an iPad Pro already checked">
</figure>

If the bank wants extra verification, the user does it only on the first device. The other devices wait until it's done.

Then each device sets up the card on its own. Apple says [no information is copied from the original device](https://support.apple.com/guide/security/card-provisioning-security-overview-sec0f005981a/web). The DPAN isn't in iCloud backup or on Apple Pay servers either. It's stored in the SE, so it can't really go up to iCloud anyway.

So what's shared is the request to add the card, not the number.

## Sources

- [Visa and Apple Pay help reduce friction during card provisioning across devices](https://www.visa.com/vcom-assets/content/dam/visa/reimagine-visa/solutions/documents/apple-pay-case-study.pdf), Visa
- [Card provisioning security overview](https://support.apple.com/guide/security/card-provisioning-security-overview-sec0f005981a/web), Apple Platform Security
- [Adding credit or debit cards to Apple Pay](https://support.apple.com/guide/security/adding-credit-or-debit-cards-to-apple-pay-secdc2567239/web), Apple Platform Security
- [Authorized Device Transfer](https://applepaypartners.apple.com/issuers/features/authorized-device-transfer), Apple Pay for Partners
- [Building a Pass](https://developer.apple.com/documentation/walletpasses/building-a-pass), Apple Developer
