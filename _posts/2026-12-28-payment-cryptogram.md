---
title: "Payment Cryptogram"
date: 2026-12-28 13:00:00
category: wallet-pay
description: "Looking for a cryptogram on my receipts, and how it's calculated"
---

When I read Apple's docs, sometimes there are things I only get after seeing them myself. One of them is the [**payment cryptogram**](https://support.apple.com/guide/security/payment-authorization-with-apple-pay-secc1f57e189/web).

I thought I was pretty much done studying receipts: AID, authorization code, terminal ID and so on. But I'd never seen a cryptogram on one. It's a random one-time code that verifies the transaction, so I figured it was just that and moved on.

But each transaction involves a card number and a cryptogram, so I thought I should look into it.

---

## Calculation

I thought it was a random code, but it's calculated, not picked. It needs the **key, transaction counter, amount, date and user verification result**, plus a **random number from the terminal**. It's different for each card network, but with the public [3DES method](https://en.wikipedia.org/wiki/ISO/IEC_9797-1#MAC_algorithm_3), it goes like this.

```
Hᵢ = Encrypt(key, Hᵢ₋₁ ⊕ Dᵢ)
which is
ARQC = MAC(key, counter ‖ amount ‖ date ‖ random number ‖ …)
-> cut data into 8 bytes each Dᵢ and keep mixing in. (btw, ‖ is just + (like 12 ‖ 34 = 1234), ARQC is a variable for cryptogram, and MAC is a calculation function)

so it would go like
key: 0123456789ABCDEFFEDCBA9876543210 (fake)
counter: 16 -> 0010 (hex)
date: 2026-12-28 -> 261228
random number: 1A2B3C4D
amount: $5.00 -> 000000000500

ARQC = MAC(key, 0010 ‖ 000000000500 ‖ 261228 ‖ 1A2B3C4D)
     = 4F8965F03F34C510
and if it's $5.01,
amount: $5.01 -> 000000000501
ARQC = MAC(key, 0010 ‖ 000000000501 ‖ 261228 ‖ 1A2B3C4D)
     = DDD3278A16F7CCAF
```
{: .wrap}

So it's like a hash. Even one cent gives a completely different code. That's why it looks random.

---

## Receipts

My receipts didn't have it, so I googled it, and it turns out some terminals do print it. So I went to Safeway, Target, Walmart, Trader Joe's and Whole Foods, and purchased with Apple Pay and plastic card each. Nothing.. (btw, AI covered the personal info in the photos and changed the card numbers)

<figure class="post-figure receipts">
  <div class="receipt"><a href="{{ '/assets/posts/payment-cryptogram/all-safeway.jpg' | relative_url }}"><img src="{{ '/assets/posts/payment-cryptogram/all-safeway.jpg' | relative_url }}" alt="Two Safeway receipts, one for the iPhone and one for the plastic card" loading="lazy"></a><span>card</span><span>apple pay</span></div>
  <div class="receipt"><a href="{{ '/assets/posts/payment-cryptogram/all-target.jpg' | relative_url }}"><img src="{{ '/assets/posts/payment-cryptogram/all-target.jpg' | relative_url }}" alt="Two Target receipts, one for the iPhone and one for the plastic card" loading="lazy"></a><span>apple pay</span><span>card</span></div>
  <div class="receipt"><a href="{{ '/assets/posts/payment-cryptogram/all-walmart.jpg' | relative_url }}"><img src="{{ '/assets/posts/payment-cryptogram/all-walmart.jpg' | relative_url }}" alt="Two Walmart receipts, one for the iPhone and one for the plastic card" loading="lazy"></a><span>apple pay</span><span>card</span></div>
  <div class="receipt"><a href="{{ '/assets/posts/payment-cryptogram/all-trader-joes.jpg' | relative_url }}"><img src="{{ '/assets/posts/payment-cryptogram/all-trader-joes.jpg' | relative_url }}" alt="Two Trader Joe's receipts, one for the iPhone and one for the plastic card" loading="lazy"></a><span>apple pay</span><span>card</span></div>
  <div class="receipt"><a href="{{ '/assets/posts/payment-cryptogram/all-whole-foods.jpg' | relative_url }}"><img src="{{ '/assets/posts/payment-cryptogram/all-whole-foods.jpg' | relative_url }}" alt="Two Whole Foods receipts, one for the iPhone and one for the plastic card" loading="lazy"></a><span>card</span><span>apple pay</span></div>
</figure>

But Mega Mart had it!!

<figure class="post-figure" style="max-width: 320px;">
  <div class="receipt"><a href="{{ '/assets/posts/payment-cryptogram/all-mega-mart.jpg' | relative_url }}"><img src="{{ '/assets/posts/payment-cryptogram/all-mega-mart.jpg' | relative_url }}" alt="Two Mega Mart receipts, one for the iPhone and one for the plastic card" loading="lazy"></a><span>card</span><span>apple pay</span></div>
</figure>

<figure class="post-figure zoom">
  <div><img src="{{ '/assets/posts/payment-cryptogram/zoom-card.jpg' | relative_url }}" alt="Mega Mart plastic card receipt close up, ATC 00E9 and ARQC 53E5B3E790F660C3" loading="lazy"><span>card</span></div>
  <div><img src="{{ '/assets/posts/payment-cryptogram/zoom-apple-pay.jpg' | relative_url }}" alt="Mega Mart Apple Pay receipt close up, ATC 0010 and ARQC E12220B08BF52438" loading="lazy"><span>apple pay</span></div>
</figure>

| | card | apple pay |
| --- | --- | --- |
| Last 4 | 1234 (FPAN) | 5071 ([DPAN](/posts/one-card-different-numbers/)) |
| ATC (transaction counter) | 00E9 (hex) = 233 | 0010 (hex) = 16 |
| ARQC (cryptogram) | 53E5B3E790F660C3 | E12220B08BF52438 |

And yes, the ATC (counter) is separate from the actual card if it's stored in Apple Pay.

<style>
.wrap pre, .wrap code { white-space: pre-wrap; }
.receipts { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 8px; }
.receipt { display: grid; grid-template-columns: 1fr 1fr; text-align: center; font-size: 11px; line-height: 20px; color: var(--muted); }
.receipt a { grid-column: 1 / 3; }
.zoom { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: center; font-size: 11px; line-height: 20px; color: var(--muted); }
.zoom img { display: block; width: 100%; height: auto; margin: 0; }
.receipt img { display: block; width: 100%; height: auto; margin: 0; }
</style>

---

## Verification

The store doesn't have the key (the one in `MAC(key, …)`), so it can't tell if the code is right. It just sends the number and code to the payment network. The network (or the bank) has the same key, so it does the same calculation and compares the two.

The code changes on every payment, so stealing the number and the code doesn't help... but what if someone steals the card number and the key?

Then it's really broken. The amount, date and random number are all known at the time of payment, so with the key, someone can keep making correct codes. That's why the key is stored in the Secure Element or the card chip.

There's still the counter (ATC) though. If the copy and the real one both make payments, the same counter shows up twice or out of order, so the bank can tell something is off. And with Apple Pay, that card number can just be disabled. And I'm sure payment networks do have extra measures of verification other than this for duplicates.

---

## Pre-play attack case

There was a real case with chip cards. [Cambridge researchers](https://arxiv.org/abs/1209.2531) found that some ATMs and terminals made random numbers that could be guessed. With a card in hand for a short time, someone could make codes ahead of time and use them later. They called it a **pre-play attack**.

The counter stops a used code from working again. The random number stops a code from being made in advance.

## Sources

- [Payment authorization with Apple Pay](https://support.apple.com/guide/security/payment-authorization-with-apple-pay-secc1f57e189/web), Apple Platform Security
- [Chip and Skim: cloning EMV cards with the pre-play attack](https://arxiv.org/abs/1209.2531), University of Cambridge
- [ISO/IEC 9797-1](https://en.wikipedia.org/wiki/ISO/IEC_9797-1), Wikipedia
