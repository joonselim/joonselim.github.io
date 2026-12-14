---
title: "If RSA breaks, what breaks in Apple Wallet"
date: 2026-12-03 12:00:00
category: wallet-pay
description: A new paper cuts the cost of breaking RSA-2048 on a quantum computer. What that would mean for Wallet passes and Apple Pay.
---

Last month, a [paper](https://arxiv.org/abs/2611.31158) cut the cost of breaking RSA-2048 on a quantum computer by up to 79%. Then the [NSA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/) asked everyone to move to post-quantum cryptography faster.

So what breaks in Wallet and Apple Pay if RSA breaks?

## Passes

In the [SHA-1 post]({% post_url 2026-11-07-sha-1-in-a-pkpass %}), the last line of defense was the signature. If you change `pass.json`, you have to update the manifest, and then the signature breaks.

That signature is made with the issuer's private key from its Pass Type ID certificate ([Apple](https://developer.apple.com/documentation/walletpasses/building-a-pass)). That key is RSA. If RSA breaks, anyone can get the private key back from the public certificate. Then:

1. Change the seat in `pass.json`.
2. Update its SHA-1 in `manifest.json`.
3. Sign it again with the issuer's key.

Wallet sees a valid pass from the real issuer. No SHA-1 collision needed.

But a pass that looks right is not a seat. At the gate, the barcode is checked against the issuer's server. Changing the seat on screen doesn't change the booking.

## Apple Pay

Apple Pay mostly uses ECC, not RSA. The [payment token](https://developer.apple.com/documentation/passkit/payment-token-format-reference) is encrypted with ECC in most regions, and with RSA only where ECC isn't allowed.

That doesn't help here. Shor's algorithm breaks ECC too, and a 256-bit curve needs fewer qubits than RSA-2048. For a quantum computer, both go together.

| Part | Crypto | If Shor works |
| --- | --- | --- |
| Pass signature | RSA | **Fake passes that Wallet trusts** |
| Payment token (EC_v1) | ECC, then AES-256 | **Token can be decrypted, signature faked** |
| Payment token (RSA_v1) | RSA, then AES-128 | **Same** |
| Merchant validation | Merchant certificate | **Someone can pose as the shop to Apple** |
| Payment approval | Symmetric key in the Secure Element | Safe |

The last row is the important one. Each payment carries a one-time cryptogram from the Secure Element. The card issuer checks it with a symmetric key, not a public key. Shor doesn't work on symmetric keys. Grover's algorithm only halves their strength.

So even if someone decrypts a token, they get a device card number and a cryptogram that's already used. They can't make a new payment with it.

## So is it practical?

Not yet. The paper is a cost estimate. It still needs over a thousand error-corrected qubits, and that machine doesn't exist.

And when it does, what breaks first is trust, not money. "Only the issuer can sign" stops being true, for passes and for tokens. The payment itself stays, because it never depended on RSA or ECC.

## Sources

- [Reducing RSA-2048 Factoring Resources Below One Billion Toffolis via LLM-Driven Verifiable Quantum Compilation](https://arxiv.org/abs/2611.31158), arXiv
- [Joint Statement from ONCD, NSA, and CISA on Recent Advances in Cryptographic and Cybersecurity Capabilities](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/), NSA
- [Building a pass](https://developer.apple.com/documentation/walletpasses/building-a-pass), Apple Developer
- [Payment token format reference](https://developer.apple.com/documentation/passkit/payment-token-format-reference), Apple Developer
