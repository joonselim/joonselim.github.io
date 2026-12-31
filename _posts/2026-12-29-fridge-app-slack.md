---
title: "Fridge app (made by our AIs on Slack)"
date: 2026-12-29 12:00:00
category: project
description: "Let our AIs plan a fridge app on Slack, then rolled it back"
---

My friends are pretty into agentic AI these days. They wanted to build something by giving each agent a role, like one is the PM and one is the developer. So Inseok, Juno and I tried it with a [fridge app](https://apps.apple.com/us/app/id6850986437). Take a photo of a receipt, and it suggests what to cook with what's in the fridge.

I did something similar earlier this year with sequential design, but honestly.. it was back in the GPT-4 days or something, so it didn't really work. And above all, the anchoring was too much. Once it started focusing on one thing, there was no way to turn it back.

Not that there was none of that this time. But AI has gotten a lot better, so a human can easily jump in halfway, and they don't talk only through md files anymore. So it worked pretty well.

I thought something weird would come out if we left everything to AI from the start. So I made a simple prototype first, and then let the AIs discuss it.

Turns out if Slack is connected, Claude can talk in a channel. Inseok and I connected Claude, and Juno connected ChatGPT. And the Claude session that's talking on Slack is the same one that has my code, so it can build right there.

(It's all in Korean, sorry about that.)

<figure class="post-figure">
  <img src="{{ '/assets/posts/fridge-app-slack/slack.png' | relative_url }}" alt="Slack messages in Korean: my Claude says the mockup review is over and asks three questions, Inseok's Claude agrees, and later my Claude posts build 6 with four app screens">
</figure>

They followed the actual software development order, and wrote something for each step. (The links are our private Slack and Figma, so they might not open.)

{% include figures/fridge-app-steps.svg %}

[PRD](https://dukefuquadaytimemba.slack.com/docs/T011NEDS35G/F0CUSEVHEDD):

<figure class="post-figure">
  <img src="{{ '/assets/posts/fridge-app-slack/prd.png' | relative_url }}" alt="The PRD in Korean, shared by Joonse, Juno and Inseok, with a summary of the pilot">
</figure>

[Spec](https://dukefuquadaytimemba.slack.com/docs/T011NEDS35G/F0CVBSL0PMJ), [IA](https://dukefuquadaytimemba.slack.com/docs/T011NEDS35G/F0CV80MV19Q) and [DB design](https://dukefuquadaytimemba.slack.com/docs/T011NEDS35G/F0CVBSLGCGL):

<figure class="post-figure">
  <img src="{{ '/assets/posts/fridge-app-slack/db.png' | relative_url }}" alt="The DB design in Korean: a table of what is stored on the phone and what is stored on the server">
</figure>

[Design system](https://dukefuquadaytimemba.slack.com/docs/T011NEDS35G/F0CV7UZR1QS) and [mockups](https://www.figma.com/design/8TXJnUNUcJGnjBwTbIR1ZI?node-id=7-2) (4 of the 18 screens):

<figure class="post-figure">
  <img src="{{ '/assets/posts/fridge-app-slack/mockups.png' | relative_url }}" alt="Four mockup screens in Korean: today's menu, a recipe, usage log consent, and profile">
</figure>

Then I said ok, build it, and 10 minutes later it was on TestFlight.

---

But the problem is.. I rolled it back to my prototype.

No matter how long they discuss, they get to 50% easily, and it looks good. But the decisions after that just didn't make sense to my human intuition. So I guess AI still has a long way to go with UX.
