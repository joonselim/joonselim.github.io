---
title: "Passport Validate"
category: project
description: Reading my passport's chip over NFC, proving it is genuine, and turning it into a digital ID on my phone.
---

Wallet can hold an ID now, so I wanted to see how a phone can trust one. I tried it with my own passport.

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <video autoplay muted loop playsinline poster="{{ '/assets/posts/passport-validate/demo-poster.jpg' | relative_url }}" style="width: 100%; display: block;">
    <source src="{{ '/assets/posts/passport-validate/demo.webm' | relative_url }}" type="video/webm">
    <source src="{{ '/assets/posts/passport-validate/demo.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

A passport has a chip, and a phone can read it with NFC. First the app scans the MRZ, the two lines at the bottom of the photo page, because they are the key that opens the chip. Then it reads the data groups: DG1 is the text on the page, DG2 is the photo, and the SOD holds the hashes of all of them, signed by the country.

But reading the chip proves nothing. Data can be copied or changed. To know the chip is genuine, the server checks three things (Passive Authentication, ICAO 9303):

| Check | What it does |
| --- | --- |
| Data integrity | Hash each data group and compare it with the hash in the SOD |
| Signature | Verify the SOD's signature with the document signer's certificate |
| Issuer trust | Build the chain from the document signer up to the country's root (CSCA) |

<figure class="post-figure">
  <img src="{{ '/assets/posts/passport-validate/result.jpg' | relative_url }}" alt="Verification result: overall PASS, data integrity MATCH with SHA-256, SOD signature VALID, issuer trust TRUSTED with the chain built to CSCA Korea">
</figure>

Only when all three pass does it say PASS. If the chain can't be checked, it says UNVERIFIED, not PASS.

```java
if (integrity.status() == Integrity.MISMATCH || signature.status() == Signature.INVALID
        || trust.status() == Trust.FAILED) {
    overall = Overall.FAIL;
} else if (trust.status() == Trust.UNVERIFIED) {
    overall = Overall.UNVERIFIED;
} else {
    overall = Overall.PASS;
}
```

On PASS, the server gives the phone a digital ID in the same shape as a mobile driver's license (ISO 18013-5). The key stays in the Secure Enclave behind Face ID, and a verifier can ask for just one thing, like "over 21", without seeing the rest.

Server: <https://github.com/joonselim/passport_validate>  
iOS app: <https://github.com/joonselim/passport_read>
