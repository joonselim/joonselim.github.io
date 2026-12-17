---
title: "Driver's Licenses in Apple Wallet"
date: 2026-12-16 12:00:00
category: wallet-pay
description: Where Apple Wallet driver's licenses work, and how a reader verifies one with ISO 18013-5.
---

Apple Wallet can hold your driver's license or state ID. At TSA checkpoints, you tap your iPhone on the reader instead of handing over the card.

It started in Arizona in March 2022. Now it's 16 states, plus Puerto Rico.

{% include tech/wallet-id-map.html %}

## How the reader verifies your ID

Apple Wallet IDs use ISO 18013-5, the standard for mobile driver's licenses ([Apple document](https://developer.apple.com/wallet/id-verifier/)).

I have a North Carolina driver's license, so I haven't tried it yet. It's said to come next spring, so I'll wait.

Anyway, on the technical side:

{% include figures/wallet-id-checks.svg %}

In short, the state signs your data, and the reader checks that the signature comes from an issuer it trusts.

What the state signs is the **MSO** (Mobile Security Object), a list of hashes, one for each field. It signs with a **DSC** (Document Signer Certificate), and the DSC is certified by the state's root, the **IACA** (Issuing Authority Certificate Authority).

{% include figures/wallet-id-cert-chain.svg %}

The reader checks the fields against those hashes, and the signature up to the IACA.

When you tap the reader, the iPhone and the reader each make a one-time key over NFC and agree on a session key from them. So everything after that is encrypted. The data itself usually moves over Bluetooth (BLE).

The iPhone has its own key too, stored in the Secure Element. Its public half is inside the MSO, so the state vouches for it. After Face ID, the Secure Element signs this session, and the reader checks that signature.

So the two signatures prove different things. The state's signature proves who issued the data. The phone's signature proves it holds the matching private key. That's why copied data won't pass on another phone.

Because the MSO has one hash per field, the reader can check just "over 21" without seeing your name or address. And all of this happens on the reader, so it works offline.

## Sources

- [Apple Wallet Driver's Licenses Coming to These U.S. States](https://www.macrumors.com/2026/12/05/apple-wallet-ids-coming-to-these-states/), MacRumors
- [Apple Wallet IDs expanding to four more states](https://www.macrumors.com/2026/08/17/apple-wallet-ids-expanding-to-four-more-states/), MacRumors (launch months)
- [Apple Wallet driver's license support launches in Virginia](https://9to5mac.com/2026/08/26/apple-wallet-drivers-license-support-launches-in-virginia/), 9to5Mac
- [Apple Wallet driver's license support launches in Oklahoma](https://9to5mac.com/2026/09/02/apple-wallet-drivers-license-support-launches-in-oklahoma/), 9to5Mac
- [Apple announces first states to adopt driver's licenses and state IDs in Wallet](https://www.apple.com/newsroom/2021/09/apple-announces-first-states-to-adopt-drivers-licenses-and-state-ids-in-wallet/), Apple Newsroom
- [Governor Lamont and Connecticut DMV announce launch of mobile ID](https://portal.ct.gov/governor/news/press-releases/2026/11-2026/governor-lamont-and-connecticut-dmv-announce-launch-of-mobile-id), State of Connecticut
- [Governor Lamont and the State Bond Commission approve investments](https://portal.ct.gov/governor/news/press-releases/2026/05-2026/governor-lamont-and-the-state-bond-commission-approve-investments), State of Connecticut
- [Verify with Wallet](https://developer.apple.com/wallet/id-verifier/), Apple Developer
