---
title: "Phone Agent (AI agent that uses phone apps)"
category: project
description: Ordering food on a real Android phone by typing one sentence, forked from Team Aristo's DDalkkak for US apps.
---

I copied [DDalkkak](https://github.com/aristoapp/DDalkkak), Team Aristo's project from Ralphthon Seoul 2026, and made my own version for US apps.

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <img src="{{ '/assets/posts/phone-agent/kfc.jpg' | relative_url }}" alt="An Android phone showing a KFC cart in Uber Eats, filled by the agent without any taps">
</figure>

You type something like "order me KFC", and the phone does the rest.

```
request → Claude (category, app, item) → service handler → Droidrun agent → taps on the real app
```

Claude turns the sentence into a typed intent, a router picks the handler for that service, and a Droidrun agent works through the app's screens over ADB, step by step.

For the US, I added an Uber Eats handler, a fast path that skips the LLM for chains like KFC or McDonald's, a short profile of food likes and dislikes, and a WhatsApp bot so I can send the request as a message.

In the demo, it went all the way through a KFC order on Uber Eats: store, cart, add-ons, checkout, without a single tap from me.
