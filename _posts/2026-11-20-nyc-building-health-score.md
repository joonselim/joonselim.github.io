---
title: "NYC Building Health Score"
category: project
description: A work sample for Daisy that turns NYC housing violation data into a list of buildings that may want a new manager.
---

Back in April, I applied for an internship at Daisy, a property management company in NYC. Instead of just sending a resume, I wanted to show that I understood their business, so I built a small [work sample](https://joonselim.github.io/nyc-building-health-analysis/).

Daisy grows by winning buildings away from their current manager. A building switches when its board thinks the current company isn't doing enough. So the question was simple: which buildings in NYC are most likely unhappy with their management, and where are they?

The answer is already in public data. NYC's HPD publishes housing violations for every residential building, updated daily. Lots of open violations, hazardous ones, and slow fixes are good signs of a badly run building.

<figure class="post-figure">
  <a href="https://joonselim.github.io/nyc-building-health-analysis/"><img src="{{ '/assets/posts/nyc-building-health/map.jpg' | relative_url }}" alt="Building Health Score map in Brooklyn: each dot is a building colored by its score, with 1055 Bergen Street open as poorly managed at 24.6 out of 100"></a>
</figure>

---

So I scored every building from 0 to 100.

| Component | Weight |
| --- | --- |
| Open violations | 30% |
| Severity (class C counts 3×, class B 2×) | 25% |
| Resolution speed | 20% |
| Recency (last 6 months) | 15% |
| Repeat violations | 10% |

Each one is min-max normalized and flipped, so a higher score means a better-run building.

```python
def normalize_inverse(series):
    scaled = MinMaxScaler().fit_transform(series.values.reshape(-1, 1)).flatten()
    return 1 - scaled
```

Out of 19,170 buildings with open violations since January 2022, 28 came out as poorly managed and 689 as struggling. The top 20 became the list for a sales team to knock first.

---

Of course, it's not perfect. Most scores bunch up between 85 and 90, and the recency part barely separates the groups. All of the top 20 had no new violations in the last 6 months, so the ranking leans on old backlog and slow fixes, not fresh problems.

<figure class="post-figure">
  <img src="{{ '/assets/posts/nyc-building-health/components.png' | relative_url }}" alt="Score components by building label: open violations, severity, resolution speed and repeat rate separate the groups, while recency sits at 50 for every group">
</figure>

Git: <https://github.com/joonselim/nyc-building-health-analysis>  
Report: <https://joonselim.github.io/nyc-building-health-analysis/>  
Slides: <https://joonselim.github.io/nyc-building-health-analysis/portfolio_deck.html>

Funny story: no one ever opened this :(
