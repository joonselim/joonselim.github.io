---
title: "Receipt scanner"
category: project
description: A small Kotlin app that turns a photo of a receipt into a clean scan and a table of items.
---

My mom was a car accident victim (thankfully, she is recovering now), and we needed to handle the receipts for it. Scanning them was hard for her, so I tried automating it. She only has to take a photo.

I'm studying Kotlin, so I wrote it in Kotlin. Well... AI wrote it, and I only read it.

(This is a mock image with sample data.)

<figure class="post-figure">
  <img src="{{ '/assets/posts/receipt-scanner/app.jpg' | relative_url }}" alt="Mock of the app with sample data: a table of date, item and price, and one receipt opened with its scan">
</figure>

{% include figures/receipt-pipeline.svg %}

Claude reads the photo and returns JSON: for every receipt in it, rough corners and a first draft.

```json
{ "receipts": [ {
  "corners": { "top_left": { "x": 212, "y": 88 }, ... },
  "date": "2026-11-24",
  "merchant": "Hanbit Orthopedic Clinic",
  "items": [ { "name": "Consultation", "price": 18400 }, ... ],
  "total": 75200
} ] }
```

The corners are only a hint, since they are often a bit off. The real edges come from the pixels. Receipt paper is bright and nearly colorless, so a pixel counts as paper when its darkest channel is above a threshold and its saturation is low.

```kotlin
val t = otsu(minCh)
val mask = BooleanArray(n) { minCh[it] > t && sat[it] < 0.3f }
```

The paper blob under Claude's hint gives a convex hull, and the smallest rectangle around the hull gives the four corners.

What was new to me in Kotlin: `Pt?` can be null and `Pt` can't, and `?:` gives a fallback. So like JavaScript, a lot fits in one line. This line tries the pixels first and falls back to Claude's hint:

```kotlin
val corners = runCatching { PaperFinder.find(photo, hint, single) }.getOrNull() ?: hint
```

Then the scan. Each pixel of the flat output is mapped back to the photo with a homography. Shadows go away by dividing by the paper's own lighting: a max filter erases the text, and a blur smooths what is left.

```kotlin
for (v in 0 until oh) for (u in 0 until ow) {
    val d = hm[6] * u + hm[7] * v + 1.0
    val x = (hm[0] * u + hm[1] * v + hm[2]) / d
    val y = (hm[3] * u + hm[4] * v + hm[5]) / d
    warped[v * ow + u] = bilinear(gray, w0, h0, x, y)
}

val bg = boxBlur(maxFilter(px, w, h, max(4, w / 90)), w, h, max(8, w / 30))
val norm = IntArray(px.size) { i -> min(255, px[i] * 245 / max(bg[i], 1)) }
```

Last, Claude checks the finished scan and fixes the draft from it. If the text reads sideways, the server doesn't rotate the image. It relabels the corners and warps again. If the crop cut something off, it scans the whole photo instead.

```kotlin
var scan = Scanner.scan(photo, corners)
var check = extractor.verify(scan, draft)

if (check.quarterTurns() != 0) {
    val turned = Scanner.scan(photo, rotate(corners, check.quarterTurns()))
    val recheck = extractor.verify(turned, draft)
    if (recheck.scanOk) { scan = turned; check = recheck }
}
if (!check.scanOk && single) {
    val whole = Scanner.scan(photo, fullPhoto(photo))
    val recheck = extractor.verify(whole, draft)
    if (recheck.scanOk) { scan = whole; check = recheck }
}
db.insert(check.applyTo(draft), notes, scan, raw)

fun rotate(q: List<Pt>, quarterTurns: Int): List<Pt> {
    val k = ((quarterTurns % 4) + 4) % 4
    return List(4) { i -> q[(i - k + 4) % 4] }
}
```

There are five of us in the family, and we're all supporting my mom. Each of us ends up with receipts here and there, and now we can collect them all in one place without duplicates. On the day she was admitted, blood got on her clothes, so we bought a pair of socks for $1. Small receipts like that used to be such a hassle to handle, but now we just take a photo and upload it. We've already processed 30 receipts this way.

My mom also has trouble using her right hand. Since all she has to do is take a photo, she can do it on her own (of course, we try to help 100%), and that's a small relief.

I hope she gets better soon.
