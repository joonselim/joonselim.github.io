---
title: "Seller Playbook (TikTok interview)"
category: project
description: A tool to get every seller ready for Black Friday, made to prepare for a TikTok interview.
---

This was also for a TikTok interview. A seller manager onboards many sellers before Black Friday, loses track of who is stuck where, and rewrites the same follow-up messages again and again. So I made a playbook for it.

<figure class="post-figure">
  <a href="https://seller-playbook-theta.vercel.app"><img src="{{ '/assets/posts/seller-playbook/seller.jpg' | relative_url }}" alt="Seller Playbook page for a sample seller: six stages with due dates counting down to Black Friday, the current stage's tasks, and a ready-written message to copy"></a>
</figure>

Getting ready has six stages, each with a D-minus date:

| Stage | Due |
| --- | --- |
| Listings live | D-45 |
| Promotion registered | D-35 |
| Inventory confirmed | D-21 |
| Creators set | D-14 |
| Livestream scheduled | D-7 |
| Final check | D-3 |

Each stage has its tasks, what "done" means, and the usual blockers. It also has three messages: kickoff, follow-up and blocked. The app fills in the seller's name, due date and days left, and picks the right one for where the seller is.

All the stages and wording live in JSON files, so they can change without touching the code.

Demo: <https://seller-playbook-theta.vercel.app>  
Git: <https://github.com/joonselim/seller-playbook>
