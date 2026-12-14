---
title: "When was this TikTok job posted? (Snowflake ID)"
category: project
description: A small tool that reads the posting time out of a lifeattiktok.com job ID.
---

It was May 1, and I still didn't have an internship. TikTok kept posting internship roles, but lifeattiktok.com doesn't show when a job went up. An old posting and a new one look the same.

Why does this matter? It's not a secret anymore: you should apply within 24 hours of a posting going up. Really, within the first hour or two if you can.

So I made a [small tool](https://joonselim.github.io/tiktok_url_when/). Paste a lifeattiktok.com URL, and it tells you roughly when the job was posted.

<figure class="post-figure">
  <a href="https://joonselim.github.io/tiktok_url_when/"><img src="{{ '/assets/posts/tiktok-job-id/decoder.jpg' | relative_url }}" alt="The decoder: a URL box and a list of TikTok internship postings with their estimated post dates"></a>
</figure>

The date is hiding in the 19-digit number at the end of the URL.

```
https://lifeattiktok.com/search/7566369771879958789
```

It isn't a running count. It looks like a Snowflake ID, the 64-bit ID format Twitter made. The top bits are a timestamp in milliseconds, and the low 22 bits are a machine ID and a sequence number. Shifting the ID right by 22 bits drops the low part and leaves only the timestamp.

But that timestamp counts from ByteDance's own epoch, which isn't public. So I took one posting whose time I knew as a reference. When you subtract two IDs, the epoch cancels out.

```
posted = ref_time − (ref_id − job_id) / 2^22  (ms)
```

For example, take a Product Strategist Intern (MBA) posting, `7566369771879958789`. As the reference, I used a Pangle posting, `7639514228211124533`, which went up on 2026-05-14 at 03:18 PT.

```
ref_id − job_id    = 73,144,456,331,165,744
÷ 2^22             = 17,438,997,347 ms
÷ 86,400,000       ≈ 201.8 days
2026-05-14 03:18 − 201.8 days ≈ 2025-10-24 07:08 PT
```

So that posting had been up for about 202 days, almost seven months.

The catch is the reference. This constant keeps changing, about every six months, so it always needs to be re-calibrated with a fresh posting. The 22-bit split is also my guess, so the result is an estimate, not an exact time.
