---
title: "Convex Hull Trick: Minimum Cost to Divide Array Into Subarrays"
date: 2026-12-21 12:00:00
category: cs-basics
description: Prefix sums, a DP from the back, and the convex hull trick for LeetCode 3500, stepped through visually.
---

At first, I solved this one with prefix sums + DP in O(n²) (with a lot of help from AI, of course).

I asked Claude if it could be optimized more, and it said to use the convex hull trick, which brings it down to O(n). So I tried solving it that way (AI basically told me everything). Honestly, I still can't solve it on my own. But I'm posting it anyway, to study the concept.

## Convex hull trick

There are some lines `y = m·x + b`, and for a given `x`, you want the smallest `y` among them. Checking every line is O(number of lines).

If the lines come in sorted by slope, and the `x` you ask about only moves in one direction, a line that loses once never wins again. So keep the lines in a deque:

- When asking about an `x`, drop lines from the front while the next one is lower.
- When adding a line, drop lines from the back that can never be the lowest anymore.

Each line goes in once and out at most once, so it's O(1) per query on average.

{% include tech/cht-lines.html %}

It works when a DP looks like `dp[i] = min over j of (a value of j) × (a value of i) + (another value of j)`.

---

So today's LeetCode problem: [3500. Minimum Cost to Divide Array Into Subarrays](https://leetcode.com/problems/minimum-cost-to-divide-array-into-subarrays/)

Split `nums` into subarrays. The `i`-th subarray `nums[l..r]` costs `(nums[0] + ... + nums[r] + k·i) × (cost[l] + ... + cost[r])`. Return the smallest total.

- `nums = [3,1,4]`, `cost = [4,6,6]`, `k = 1` → `110`. Split into `[3,1]` and `[4]`: `(4 + 1) × 10 + (8 + 2) × 6 = 50 + 60`.

So it should be approached like this:

- The `k·i` part is the hard one, since `i` depends on how many cuts came before. But the `i`-th subarray is covered by `i` starts: its own and every one before it. So each time a subarray starts at `l`, add `k × (cost from l to the end)` instead.
  - `[3,1] | [4]` with `k = 1`: `1 × 16 + 1 × 6 = 22`, same as `1·1·10 + 1·2·6`.
- Now a subarray's cost only depends on where it starts and ends. `dp[l]` = the smallest cost to divide `nums[l..n-1]`. `dp[n] = 0`, and the answer is `dp[0]`.
- If the first subarray is `nums[l..r-1]`, the rest is `dp[r]`. Trying every `r` is O(n²).

```text
dp[l] = min over r of  prefix_nums[r] × (prefix_cost[r] - prefix_cost[l]) + k × (prefix_cost[n] - prefix_cost[l]) + dp[r]
```

- The `k` part doesn't depend on `r`. The rest is a line for each `r`:

```text
(dp[r] + prefix_nums[r] × prefix_cost[r])  +  (-prefix_nums[r])  ×  prefix_cost[l]
                  b                                  m                    x
```

- `nums` and `cost` are positive. As `l` goes down, `x` gets smaller, and each new line is flatter than the ones before. So the convex hull trick fits, and the whole DP is O(n).

## Code

The O(n²) DP first:

```python
class Solution:
    def minimumCost(self, nums: List[int], cost: List[int], k: int) -> int:
        n = len(nums)
        prefix_nums = [0] * (n+1)
        prefix_cost = [0] * (n+1)

        for i in range(n):
            prefix_nums[i+1] = prefix_nums[i] + nums[i]
            prefix_cost[i+1] = prefix_cost[i] + cost[i]
        
        dp = [float('inf')] * (n+1)
        dp[n] = 0

        for l in range(n-1,-1,-1):
            for r in range(l+1,n+1):
                segment = prefix_nums[r] * (prefix_cost[r] - prefix_cost[l])
                total = segment + (k * (prefix_cost[-1] - prefix_cost[l])) + dp[r]
                if dp[l] > total:
                    dp[l] = total
        return dp[0]
```

Then with the convex hull trick:

```python
from collections import deque

class Solution:
    def minimumCost(self, nums: List[int], cost: List[int], k: int) -> int:
        n = len(nums)
        prefix_nums = [0] * (n+1)
        prefix_cost = [0] * (n+1)

        for i in range(n):
            prefix_nums[i+1] = prefix_nums[i] + nums[i]
            prefix_cost[i+1] = prefix_cost[i] + cost[i]
        
        dp = [float('inf')] * (n+1)
        dp[n] = 0
        q = deque()
        b = dp[n] + prefix_nums[n] * prefix_cost[n]
        m = -prefix_nums[n]
        q.append([m,b])
        for l in range(n-1,-1,-1):
            x = prefix_cost[l]
            while(len(q) > 1 and (q[0][0] * x + q[0][1]) >= (q[1][0] * x + q[1][1])):
                q.popleft()
            dp[l] = (q[0][0] * x + q[0][1]) + (k* (prefix_cost[-1] - prefix_cost[l]))
            
            m3,b3 = -prefix_nums[l],dp[l] + prefix_nums[l] * prefix_cost[l]
            while(len(q)>1):
                m1,b1 = q[-2]
                m2,b2 = q[-1]
                if (b3-b2) * (m1-m2) >= (b2-b1) * (m2-m3):
                    q.pop()
                else:
                    break
            q.append([m3,b3])

        return dp[0]
```

## Step through

Each `l` takes three steps: drop from the front, compute `dp[l]`, then add the new line.

{% include tech/cht-dp.html %}
