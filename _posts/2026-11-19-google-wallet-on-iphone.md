---
title: "Google Wallet on iPhone, without tap"
date: 2026-11-19 09:00:00 +0900
category: industry
description: Google Wallet came to iPhone in the US, but without tap to pay. What each wallet can do, and why tap is missing.
---

At a company I used to work for, we submitted an iPhone app for App Store review. It had a feature that took users to a separate page where they could buy things, and it kept getting rejected. But now Apple approves an app like this, one that handles payments on its own. The world has really changed a lot.

Google Wallet came to iPhone in the US. But you can't tap your iPhone to pay with it at a store ([BGR](https://www.bgr.com/2326960/google-wallet-finally-available-ios/)).

Here is what each wallet can do ([Google](https://blog.google/products-and-platforms/platforms/google-pay/wallet-available-ios-united-states/)).

| | Apple Wallet | Google Wallet on Android | Google Wallet on iPhone |
| --- | --- | --- | --- |
| Tap to pay in stores | Yes | Yes | **No** |
| Online checkout | Yes, Apple Pay | Yes, Google Pay | Yes, Google Pay |
| Boarding passes and tickets | Yes | Yes | Yes |
| Passes and receipts from Gmail | No | Yes | Yes |
| Loyalty and gym cards by camera | No | Yes | Yes |
| Order tracking | Yes | Yes | Yes, including AI agent purchases |
| Transit cards | Yes | Yes | Not listed |
| Digital IDs | Yes | Yes | Not listed |
| Car keys | Yes | Yes | Not listed |

---

## The tap part

Google only says tap to pay "isn't supported on iOS at this time." It gives no reason.

Google is not locked out. Since iOS 18.1, Apple lets other apps use the iPhone's NFC chip and Secure Element for in-store payments, and the US is one of the first countries ([Apple](https://www.apple.com/newsroom/2024/08/developers-can-soon-offer-in-app-nfc-transactions-using-the-secure-element/)). A user can even set another app as the default contactless app.

But the door has conditions.

| What tap on iPhone needs | Where Google stands |
| --- | --- |
| iOS 18.1 or later | Open |
| Supported country | US is included |
| Commercial agreement with Apple | Not announced |
| NFC and SE entitlement from Apple | Not announced |
| Fees to Apple | Amount not public |

So the market is open, and the cost is the main thing left. My guess is the fee. Google would pay Apple on its taps, while most iPhone users already have Apple Pay set up. That is a real cost for a small number of people who would switch.

<figure class="post-figure">
  <img src="{{ '/assets/posts/google-wallet-on-iphone/tap.png' | relative_url }}" alt="Sketch: Apple Pay is built into iOS and tap works today, while Google Wallet's tap is open since iOS 18.1 but has to go through an Apple fee before reaching the terminal">
</figure>

## Where Google is going

Google calls the app "a secure hub for managing agentic purchases across Google." BGR, citing ZDNet, adds that users can let Gemini buy things under a max budget. Google's own post does not mention Gemini or a budget.

So Google is not fighting Apple at the register. It puts its wallet where AI purchases end up.

Of course, the fee is only my guess, since Google gave no reason. If Google adds tap later, it may simply mean the Apple deal took time.

## Sources

- [BGR: Google Wallet is finally available on iOS](https://www.bgr.com/2326960/google-wallet-finally-available-ios/)
- [Google: Google Wallet is now available on iOS in the U.S.](https://blog.google/products-and-platforms/platforms/google-pay/wallet-available-ios-united-states/)
- [Apple: Developers can soon offer in-app NFC transactions using the Secure Element](https://www.apple.com/newsroom/2024/08/developers-can-soon-offer-in-app-nfc-transactions-using-the-secure-element/)
