---
title: "DP: Subsequences With Equal GCD"
date: 2026-12-10 12:00:00
category: cs-basics
description: A DP over (GCD of seq1, GCD of seq2) states for LeetCode 3336, stepped through visually.
---

Another DP problem today. What DP is was covered in the [last DP post]({% post_url 2026-11-20-maximize-consecutive-elements %}).

---

So today's LeetCode problem: [3336. Find the Number of Subsequences With Equal GCD](https://leetcode.com/problems/find-the-number-of-subsequences-with-equal-gcd/)

Pick two non-empty subsequences `seq1` and `seq2` from `nums` that don't share any index. Count the pairs where the GCD of `seq1` equals the GCD of `seq2`. `(seq1, seq2)` and `(seq2, seq1)` count as different pairs. Return the count modulo `10⁹ + 7`.

- `[10,20,30]` → `2`. `[10]` and `[20,30]` both have GCD 10, in either order.
- `[1,2,3,4]` → `10`.
- `[1,1,1,1]` → `50`.

So it should be approached like this:

- `dp[(g1, g2)]` = number of ways to split the numbers seen so far so that `seq1` has GCD `g1` and `seq2` has GCD `g2`.
- GCD `0` means the subsequence is still empty, since `gcd(0, x) = x`. So it starts at `dp = {(0, 0): 1}`.
- Each number has three choices: skip it, add it to `seq1`, or add it to `seq2`.
- Different choices can end in the same state. Their counts are added together instead of being tracked one by one. That is what keeps it fast.
- The answer is the sum of `dp[(g, g)]` with `g ≠ 0`.

For example, `nums = [2,2]`:

{% include tech/dp-gcd-tree.html %}

Every GCD is at most 200, so there are at most 201 × 201 states, and each number visits each state once.

## Code

```python
from math import gcd
class Solution:
    def subsequencePairCount(self, nums: List[int]) -> int:
        dp = {(0,0):1}
        n = len(nums)
        mod = 10**9 + 7

        for number in nums:
            new_dp = dp.copy()  # skip number
            for key,value in dp.items():
                gcd1, gcd2 = key
                new1 = (gcd1, gcd(gcd2,number))  # add to seq2
                new2 = (gcd(gcd1,number), gcd2)  # add to seq1
                new_dp[new1] = (new_dp.get(new1,0) + value) % mod
                new_dp[new2] = (new_dp.get(new2,0) + value) % mod
            dp = new_dp

        ans = 0        
        for key,value in dp.items():
            gcd1, gcd2 = key
            if gcd1!=0 and gcd1==gcd2:  # both non-empty, same gcd
                ans+=value
        return ans % mod
```

## Step through it

Each step processes one number. Rows are the GCD of `seq1`, columns the GCD of `seq2`. The cells that changed are filled.

{% include tech/dp-gcd.html %}
