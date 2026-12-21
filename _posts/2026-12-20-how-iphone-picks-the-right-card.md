---
title: "Apple's ECP (Enhanced Contactless Polling)"
date: 2026-12-20 12:00:00
category: wallet-pay
description: One NFC tap pays with Clipper on a bus and opens a car with a car key. How the reader tells the iPhone what it is, with Apple's ECP.
---

This one might be a bit of a hardware post.

When I wrote [NFC vs UWB car keys](/posts/nfc-vs-uwb-car-keys/), I watched the [WWDC car key video](https://developer.apple.com/videos/play/wwdc2020/10006/), and one thing made me wonder. On a bus, I can tap my iPhone to pay with Clipper, but NFC car keys work the same way. So how does the iPhone know which one to use?

<figure class="post-figure" style="max-width: 440px; margin-left: auto; margin-right: auto;">
  <video autoplay muted loop playsinline aria-label="The Wallet settings animation for Express Mode: an iPhone moves to a transit reader and shows a check mark" poster="{{ '/assets/posts/apple-ecp/express-mode-poster.jpg' | relative_url }}" style="width: 100%; display: block; border-radius: 10% / 25%;">
    <source src="{{ '/assets/posts/apple-ecp/express-mode.webm' | relative_url }}" type="video/webm">
    <source src="{{ '/assets/posts/apple-ecp/express-mode.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

Is the frequency different? It didn't seem likely, since it's all NFC. (btw, it isn't. Both use 13.56 MHz.)

I looked for a document. Apple [explains the idea](https://register-docs.apple.com/public-docs/docs/3-requirements), but gives the actual protocol only to its partners. Then I found [kormax's GitHub repo](https://github.com/kormax/apple-enhanced-contactless-polling), which reverse engineered it. So I'm writing it down here to study it.

---

## Polling

I didn't know much about NFC, but a reader keeps polling (meaning that it repeatedly sends signals to check for each card type: A, B and F).

Apple adds one more signal to that loop, called **ECP** (Enhanced Contactless Polling), which contains information about the reader's type.

{% include figures/ecp-polling.svg %}

So the iPhone listens to this ECP, then responds with the matching pass.

---

## TCI

Apple has [a patent](https://patents.google.com/patent/US11200557B2/en) on this. In one line: each group of readers gets its own ID, and the reader sends that ID first, so the phone can pick the right card without asking the user.

That ID is the **TCI** (Terminal Capabilities Identifier). It's 3 bytes.

The patent doesn't list the real values. kormax found them by reverse engineering.

| Reader | Type | TCI |
| --- | --- | --- |
| Clipper (San Francisco) | `01` transit | `03 00 07` |
| TAP (LA) | `01` transit | `03 00 05` |
| BMW | `02` access | `01 00 01` to `01 00 03` |
| Hyundai | `02` access | `01 03 01` to `01 03 06` |

So a bus and a car send different IDs over the same frequency.

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <img src="{{ '/assets/posts/apple-ecp/kormax-clipper-flipper-zero.webp' | relative_url }}" width="520" height="520" loading="lazy" alt="A Flipper Zero held against a locked iPhone, and the Clipper card appears on the iPhone screen">
  <figcaption>source: <a href="https://github.com/kormax/apple-enhanced-contactless-polling">kormax</a></figcaption>
</figure>

---

## Without ECP

There are some readers that do not have ECP, like T-money in Korea. According to kormax, if the iPhone hears only the normal A polling, it responds with T-money, as long as T-money is set to Express Mode. If no pass is set for that, it shows the default payment card and waits for Face ID.

---

So this is how iPhone knows how to react to NFC card readers. Android can do something similar too, with [Observe Mode](https://developer.android.com/develop/connectivity/nfc/hce#observe-mode) since Android 15.

P.S. Express Mode has to be set for each pass for this!

## Sources

- [Apple Enhanced Contactless Polling](https://github.com/kormax/apple-enhanced-contactless-polling), kormax
- [Scalable wireless transaction system (US11200557B2)](https://patents.google.com/patent/US11200557B2/en), Apple patent
- [Apple Wallet Access Program Guide: Requirements](https://register-docs.apple.com/public-docs/docs/3-requirements), Apple
- [WWDC20: Introducing Car Keys](https://developer.apple.com/videos/play/wwdc2020/10006/), Apple
- [Use Express Mode with transit cards, passes, and keys in Apple Wallet](https://support.apple.com/en-us/105123), Apple Support
- [Host-based card emulation: Observe Mode](https://developer.android.com/develop/connectivity/nfc/hce#observe-mode), Android Developers
