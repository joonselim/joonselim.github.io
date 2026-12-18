---
title: "Passport Validate"
category: project
description: Reading my passport's chip over NFC, checking the data is real and unchanged, and turning it into a digital ID on my phone.
---

In October, I interviewed for a security engineering role. I built this to study for it, so I'm sharing it here.

Apple Wallet can hold an ID now, but neither of mine works. My North Carolina driver's license isn't supported, and Digital ID only takes US passports. So I built my own prototype. I used my passport, because unlike my license, it has a chip signed by the country, so I also got to try reading a chip.

{% include figures/passport-validate-flow.svg %}

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <video autoplay muted loop playsinline poster="{{ '/assets/posts/passport-validate/demo-poster.jpg' | relative_url }}" style="width: 100%; display: block;">
    <source src="{{ '/assets/posts/passport-validate/demo.webm' | relative_url }}" type="video/webm">
    <source src="{{ '/assets/posts/passport-validate/demo.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

Reading a passport is a two-step process: 1. read the MRZ, 2. read the chip.

| Item | Contents |
| --- | --- |
| Data Group 1 (DG1) | Name, passport number, nationality, date of birth, sex, expiry date |
| Data Group 2 (DG2) | Face photo + metadata (ex. image type, size, pose) |
| SOD (Document Security Object) | The hash of every data group, signed by the country |

First, the app scans the MRZ (Machine Readable Zone) with the camera. It's the two lines at the bottom of the photo page that contain the DG1 info, and they look like `L898902C36UTO7408122F1204159<<<<<<<<<<<<<<06`.

With the MRZ as the key, the phone opens the chip and reads it over NFC. This is the real data, and it gives DG2 and the SOD.

But reading the chip proves nothing. Data can be forged. To know the data came from the country and wasn't changed, the server checks three things (Passive Authentication, ICAO 9303):

| Check | Function |
| --- | --- |
| Data integrity | Hash each data group and compare it with the hash in the SOD |
| Signature | Verify the SOD's signature with the document signer's certificate |
| Issuer trust | Build the chain from the document signer up to the country's root (CSCA) |

<figure class="post-figure">
  <img src="{{ '/assets/posts/passport-validate/result.jpg' | relative_url }}" alt="Verification result: overall PASS, data integrity MATCH with SHA-256, SOD signature VALID, issuer trust TRUSTED with the chain built to CSCA Korea">
</figure>

Getting Korea's root certificate (CSCA-KOREA) from the Ministry of Foreign Affairs was hard, so I took it from the [German BSI Master List](https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/ElekAusweise/CSCA/GermanMasterList.html), a list that collects CSCA certificates from many countries.

Here, PASS, FAIL and UNVERIFIED check whether the data was forged or changed, not whether the passport itself is valid.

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

After this, the server converts the data into an mdoc, which uses CBOR. (Honestly, I don't know what CBOR is, but it's like a binary JSON, and used by ISO 18013-5.) Each field is hashed with a random salt, and the server signs the list of hashes together with the iPhone's public key. So the ID on the phone is signed like the chip was, only the signer is my server instead of the country.

The key stays in the Secure Enclave behind Face ID, and a verifier can ask for just one thing, like "over 21", without seeing the rest.

Stack: Swift (SwiftUI, CoreNFC, Vision) for the iOS app, and Spring Boot, JMRTD and Bouncy Castle for the server.

Server: <https://github.com/joonselim/passport_validate>  
iOS app: <https://github.com/joonselim/passport_read>

I don't plan to put it on the App Store, though.
