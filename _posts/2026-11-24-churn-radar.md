---
title: "Churn Radar (TikTok interview)"
category: project
description: An early-warning dashboard for ad agencies about to pull their budget, made to prepare for a TikTok interview.
---

I made this to prepare for a TikTok interview. An ad platform's account team often learns that an agency is leaving only when the budget is formally pulled. So the question was: can we see it coming a few weeks earlier?

<figure class="post-figure">
  <a href="https://churn-signal.vercel.app"><img src="{{ '/assets/posts/churn-radar/dashboard.jpg' | relative_url }}" alt="Churn Radar: agencies ranked by risk score, with the top one open showing a score of 96, why it matters now, which products are slipping, and outside market context"></a>
</figure>

Each agency gets a risk score from seven leading signals: pacing change, spend month over month, active campaigns, ROAS change, days since the last optimization, days since the rep last talked to them, and open tickets.

Each one is scaled to 0–100 and blended into one score, with tiers from Healthy to Critical and a suggested next step. The panel states the conclusion first: why this matters now, and what to do.

To get the weights, I trained a logistic regression on 400 past agencies, comparing the last 4 weeks with the 4 before. The 5-fold ROC AUC was 0.77, and days since the rep last made contact carried the most weight. Google Trends and stock prices for each advertiser's brands sit beside the score as outside context, never mixed into it.

Of course, all the agency data is made up. The live dashboard also still uses hand-set weights, not the trained ones.

Demo: <https://churn-signal.vercel.app>  
Git: <https://github.com/joonselim/churn_signal>
