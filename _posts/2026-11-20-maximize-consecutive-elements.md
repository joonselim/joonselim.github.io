---
title: "DP: Maximize Consecutive Elements"
date: 2026-11-20 12:00:00 +0900
category: cs-basics
description: What dynamic programming is, and a short DP solution to LeetCode 3041, stepped through visually.
---

I will cover DP later, but this [LeetCode problem](https://leetcode.com/problems/maximize-consecutive-elements-in-an-array-after-modification/) was very simple, so I just wanted to cover a little today.

## What DP is

Dynamic programming (DP) solves a big problem by breaking it into smaller problems that **repeat**. Each small answer is computed once, stored, and reused.

Fibonacci is the classic example. `fib(n) = fib(n-1) + fib(n-2)`. Plain recursion computes the same values over and over:

{% include tech/dp-fib.html %}

To solve something with DP, decide what `dp[i]` stores, and how to fill it from answers that are already stored.

---

So today's LeetCode problem: [3041. Maximize Consecutive Elements in an Array After Modification](https://leetcode.com/problems/maximize-consecutive-elements-in-an-array-after-modification/)

You get an array of positive integers. Each number can be raised by 1, or left alone. Then pick as many numbers as you can so that, once sorted, they form a run with no gaps, like `3, 4, 5`. Return the length of the longest such run.

- `[2,1,5,1,1]` → `3`. Raise one `2` to `3` and one `1` to `2`, then pick `1, 2, 3`.
- `[1,4,7,10]` → `1`. The gaps are too big.

So it should be approached like this:

- `dp[v]` = length of the longest run that **ends at value `v`**.
- Sort the array, then each `x` has two choices.
  - Raise it to `x+1`. It extends the run ending at `x`: `dp[x+1] = dp[x] + 1`
  - Keep it as `x`. It extends the run ending at `x-1`: `dp[x] = dp[x-1] + 1`
- The answer is the largest value in `dp`.

## Code

```python
class Solution:
    def maxSelectedElements(self, nums: List[int]) -> int:
        nums.sort()
        dp = {}

        for x in nums:
            dp[x+1] = dp.get(x, 0) + 1  # raise x to x+1
            dp[x] = dp.get(x - 1, 0) + 1  # keep x
        return max(dp.values())
```

The order of the two lines matters. If `dp[x]` were updated first, `dp[x+1]` would read a run that already uses this `x`, and one number would count twice, as both `x` and `x+1`.

## Step through it

Each step runs one line of the loop. The cells that are read are outlined, and the cell that is written is filled.

{% include tech/dp-consecutive.html %}
