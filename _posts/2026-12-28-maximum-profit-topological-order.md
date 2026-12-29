---
title: "Greedy (which did not work)"
date: 2026-12-28 12:00:00
category: cs-basics
description: "Algorithm review for the day"
---

I was stuck on [this problem](https://leetcode.com/problems/maximum-profit-from-valid-topological-order-in-dag/) for two hours, and ultimately gave up and solved it with AI.

I surely thought this was greedy and there was no need to explore everything, but.. AI said this is DP (like.. as always. why wouldn't it be?)

---

There are `n` nodes with scores, and an edge `u → v` means `u` has to come before `v`. Put all the nodes in a valid order. Each node earns `score × position`, with positions starting at 1. Return the largest total. So I thought.. this is definitely about optimization with greedy search.

- `edges = [[0,1],[0,2]]`, `score = [1,6,3]` → `25`. The order is `0, 2, 1`: `1×1 + 3×2 + 6×3`.

## Greedy

Greedy takes whatever looks best right now, and never goes back.

Here, big scores should go late, so the idea is to always take the smallest score available. Without edges, that's just sorting, and it's right.

But after massive cries, I saw this comment, and he was right, greedy doesn't work on this case.

<figure class="post-figure">
  <img src="{{ '/assets/posts/maximum-profit-topological-order/greedy-comment.png' | relative_url }}" alt="LeetCode comment by askyamum: those trying greedy will get wrong answer for edges = [[1,2],[0,3],[1,4],[2,3],[1,3]], score = [50913,47946,97391,27488,69147]. Greedy order 1,0,4,2,3, actual answer 1,0,2,3,4">
</figure>

{% include tech/topo-greedy.html %}

After `1, 0`, greedy takes node 4 because it's smaller than node 2, but node 3, the smallest score of all, is locked behind node 2. So 3 ends up last with the biggest multiplier, while taking 2 first would have unlocked it earlier.

Well.. turns out I did not cover the actual algorithm today,, but I will when I actually solve one with greedy.
