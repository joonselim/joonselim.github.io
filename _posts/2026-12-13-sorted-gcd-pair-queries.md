---
title: "Inclusion-Exclusion: Sorted GCD Pair Queries"
date: 2026-12-13 12:00:00
category: cs-basics
description: Counting GCD pairs with inclusion-exclusion, then prefix sums and binary search, for LeetCode 3312.
---

This one mixes GCD, divisibility, combinations and inclusion-exclusion in one problem.

## What inclusion-exclusion is

When you count things in two groups by adding each group, the things in both groups get counted twice. So subtract them once.

For example, how many numbers from 1 to 12 are divisible by 2 or 3?

{% include tech/ie-venn.html %}

The same idea works with more groups: add, subtract what was counted too many times, and keep going until each thing is counted once.

---

So today's LeetCode problem: [3312. Sorted GCD Pair Queries](https://leetcode.com/problems/sorted-gcd-pair-queries/)

Take every pair of numbers in `nums`, compute their GCD, and sort all those GCDs into one list. Each query is an index into that list. Return the value at each index.

- `nums = [2,3,4]`. The pair GCDs are `1, 2, 1`, so the sorted list is `[1,1,2]`. Queries `[0,2,2]` → `[1,2,2]`.
- `nums = [4,4,2,1]`. The sorted list is `[1,1,1,2,2,4]`. Queries `[5,3,1,0]` → `[4,2,1,1]`.

So it should be approached like this:

- `nums` can have 10⁵ numbers, so there are about 5 × 10⁹ pairs. Listing them all is too slow.
- But every number is at most 5 × 10⁴. So instead of listing pairs, count how many pairs have GCD **exactly `g`**, for each `g`.
- If `cnt` numbers are divisible by `g`, then `comb(cnt, 2)` pairs have both numbers divisible by `g`. Their GCD is `g`, `2g`, `3g`, …
- So subtract the pairs whose GCD is `2g`, `3g`, …. Going from the largest `g` down, those counts are already done.

For example, `nums = [4,4,2,1]` and `g = 2`:

{% include tech/ie-gcd-pairs.html %}

- Then take a prefix sum, so `gcds[g]` becomes the number of pairs with GCD ≤ `g`.
- The sorted list is just `1` repeated, then `2` repeated, and so on. So the answer to query `q` is the smallest `g` with `gcds[g] > q`. Binary search finds it.

## Code

```python
class Solution:
    def gcdValues(self, nums: List[int], queries: List[int]) -> List[int]:
        mx = max(nums)
        freq = [0] * (mx+1)
        gcds = [0] * (mx+1)

        for number in nums:
            freq[number] += 1

        for i in range(mx,0,-1):
            cnt_multiple = 0
            cnt_gcd_count = 0
            for j in range(i,mx+1,i):
                cnt_multiple += freq[j]  # numbers divisible by i
                cnt_gcd_count += gcds[j]  # pairs with a bigger gcd
            gcds[i] = comb(cnt_multiple,2) - cnt_gcd_count  # gcd exactly i

        for i in range(1,len(gcds)):
            gcds[i] += gcds[i-1]  # gcd <= i

        ans = []
        for query in queries:
            candidate = 0
            left = 0
            right = len(gcds)-1
            while(left <= right):
                mid = (right+left)//2
                if gcds[mid] > query:
                    candidate = mid
                    right = mid - 1
                else:
                    left = mid + 1
            ans.append(candidate)
        return ans
```

## Step through it

Each step runs one pass of a loop. The cells that are read are outlined, and the cell that is written is filled.

{% include tech/ie-gcd.html %}
