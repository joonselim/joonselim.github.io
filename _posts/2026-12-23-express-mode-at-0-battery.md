---
title: "Using Apple Wallet at 0% battery"
date: 2026-12-23 12:00:00
category: wallet-pay
description: I drained my iPhone to 0% and tapped it on a bus. Why a transit card still works when the phone is off.
---

I got curious while studying [ECP](/posts/how-iphone-picks-the-right-card/). There were times my phone died on the way home, but NFC was still alive, so I could tap my transit card and get home. iPhone is supposed to do this too with Express Mode, so I wanted to try it.

---

## Power

It's nothing fancy. When an iPhone hits 0% and turns off, the battery isn't really at 0%. Only iOS is off. There's this thing called **power reserve**, a little battery saved for NFC and the Secure Element.

I don't know exactly how much is left. [Apple's patent](https://patents.google.com/patent/US11086387B2/en) says iOS turns off when the battery drops to about 3.2V (actual mAh is not stated), and after that only Express Mode runs. It lasts up to five hours. Then Express Mode turns off too.

{% include figures/battery-reserve.svg %}

It doesn't work if I turn the iPhone off myself, though. That [turns off NFC too](https://arxiv.org/abs/2205.06114).

---

## Trying it

I set both Clipper and TAP to Express Mode (just to see if it still picks the right card when it's off) and drained the battery to 0%.

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <img src="{{ '/assets/posts/express-mode-0-battery/battery.jpg' | relative_url }}" alt="iPhone at 0% showing a red battery icon and the text Express Cards and Keys Available">
</figure>

Then I got on a bus and tapped it. I didn't really need to bring up Apple Wallet or anything. It worked, and it paid with Clipper, not TAP.

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <video autoplay muted loop playsinline aria-label="An iPhone at 0% battery is tapped on a Clipper reader on a bus, and the reader shows Travel OK" poster="{{ '/assets/posts/express-mode-0-battery/tap-poster.jpg' | relative_url }}" style="width: 100%; display: block;">
    <source src="{{ '/assets/posts/express-mode-0-battery/tap.webm' | relative_url }}" type="video/webm">
    <source src="{{ '/assets/posts/express-mode-0-battery/tap.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

It's the [Secure Element](https://patents.google.com/patent/US11200557B2/en) that picks the card, not iOS, so it still works when the phone is off. More on how it picks the card in the [previous post](/posts/how-iphone-picks-the-right-card/).

## Sources

- [Express Cards with power reserve](https://support.apple.com/guide/security/express-cards-with-power-reserve-sec90cd29d1f/web), Apple Platform Security
- [Use Express Mode with transit cards, passes, and keys in Apple Wallet](https://support.apple.com/en-us/105123), Apple Support
- [Management of near field communications using a low power express mode (US11086387B2)](https://patents.google.com/patent/US11086387B2/en), Apple patent
- [Scalable wireless transaction system (US11200557B2)](https://patents.google.com/patent/US11200557B2/en), Apple patent
- [Evil Never Sleeps: When Wireless Malware Stays On After Turning Off iPhones](https://arxiv.org/abs/2205.06114), TU Darmstadt
