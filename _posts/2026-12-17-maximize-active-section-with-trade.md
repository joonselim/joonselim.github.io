---
title: "Segment Tree: Maximize Active Section with Trade II"
date: 2026-12-17 12:00:00
category: cs-basics
description: Blocks, prefix sums, binary search and a segment tree for LeetCode 3501, stepped through visually.
---

This problem takes a few steps: figure out how much one trade adds → compress the string into blocks → binary search → range max query → fix the edges.

At first glance, I thought I could get the counts with prefix sums from left and right, find the max, and just add it to the number of `1`s, because the [previous problem](https://leetcode.com/problems/maximize-active-section-with-trade-i/) is the same but medium, and I solved it like that. But it kept timing out. The worst case was O(n²), or more exactly O(q · n). I really couldn't see a way out, so I asked AI, and it said to use a segment tree or a sparse table to bring it down to O(n + q log n).

Honestly, I barely remembered segment trees... and sparse table, I had never even heard of it. No joke.

Anyway, this one took me about three days, even while asking AI stuff all the way, so I'm leaving it here to remember it. Sparse table is for later. Today, I just want to cover the segment tree, the simpler basic idea, and how it's queried in this problem.

## Segment tree

A segment tree answers questions about a range, like the max of `arr[l..r]`, in O(log n). Each leaf is one element, and each parent stores the max of its two children. A range is then covered by a few nodes, instead of every element in it.

{% include tech/st-tree.html %}

Building it is O(n). After that, each range query touches about 2 log n nodes.

---

So today's LeetCode problem: [3501. Maximize Active Section with Trade II](https://leetcode.com/problems/maximize-active-section-with-trade-ii/)

`s` is a binary string, and `1` means active. One trade turns a block of `1`s that has `0`s on both sides into `0`s, then turns a block of `0`s that has `1`s on both sides into `1`s. Each query `[l, r]` allows one trade only inside `s[l..r]`, with an extra `1` imagined at both ends of that substring. For each query, return the most `1`s that `s` can have.

- `s = "1000100"`, query `[0,6]` → `7`. With the extra `1`s it is `110001001`. Turn the middle `1` off, then the six `0`s all become `1`.
- `s = "1000100"`, query `[0,4]` → `2`. `10001` has no `1` block with `0`s on both sides, so no trade.

So it should be approached like this:

- A trade removes a `1` block between two `0` blocks. The three blocks become one `0` block, and then all of it turns into `1`. So the gain is the left `0` block plus the right `0` block.

{% include tech/st-trade.html %}

- So the answer is the number of `1`s in `s`, plus the best gain from a `0` block, `1` block, `0` block inside the query.
- Group `t = '1' + s + '1'` into blocks of the same character (`arr`). Block 0 is `1`s, and then they alternate, so the odd blocks are `0` blocks.
- A prefix sum over the block lengths (`stacked`) gives where each block ends. Binary search on it finds the blocks where the query starts and ends.
- Each pair's gain, `arr[i] + arr[i+2]`, is a leaf of the segment tree. The best pair fully inside the query is then one range max.
- The pairs at the two ends can be cut by the query, so they are checked separately with the cut lengths.

## Code

```python
class Solution:
    def maxActiveSectionsAfterTrade(self, s: str, queries: List[List[int]]) -> List[int]:
        
        t = '1' + s + '1'
        n = len(t)
        ones = -1
        before = t[0]
        arr = [1]
        for i in range(1,n):
            now = t[i]
            ones +=1 if now == '1' else 0
            if now == before:
                arr[-1] += 1
            else:
                arr.append(1)
            before=now
        
        stacked = arr[0:]
        for i in range(1,len(arr)):
            stacked[i] += stacked[i-1]  # where each block ends

        size = len(arr)
        tree = [0] * (2 * size)
        for i in range(1, len(arr) - 2, 2):
            tree[size + i] = stacked[i+2] - stacked[i-1] - arr[i+1]  # arr[i] + arr[i+2]
        for i in range(size - 1, 0, -1):
            tree[i] = max(tree[2*i], tree[2*i+1])  # max of two children

        
        ans = []
        ans1 = 0
        ans2 = 0
        for query in queries:
            begin = query[0] + 1
            end = query[1] + 1
            left = 0
            right = len(stacked)-1
            while (left < right):
                mid = (left + right) // 2
                if stacked[mid] <= begin:
                    left = mid + 1
                else:
                    right = mid

            ans1=left  # block where the query starts
            left = 0
            right = len(stacked)-1
            while (left < right):
                mid = (left + right) // 2
                if stacked[mid] <= end:
                    left = mid + 1
                else:
                    right = mid
            ans2 = left  # block where it ends
            
            mx = 0
            
            l = ans1 + 1 + size
            r = ans2 - 2 + size
            while l < r:
                if l % 2 == 1:
                    mx = max(mx, tree[l])
                    l += 1
                if r % 2 == 1:
                    r -= 1
                    mx = max(mx, tree[r])
                l = l//2
                r = r//2
            for i in (ans1,ans2-2):  # pairs cut by the query
                if i % 2 != 0 and ans1 <= i and i + 2 <= ans2:
                    a = arr[i]
                    b = arr[i+2]
                    if i == ans1:
                        a = stacked[ans1] - begin
                    if i+2 == ans2:
                        b = end - stacked[ans2-1] + 1
                    mx = max(mx, a+b)

            ans.append(mx + ones)

        return ans
```

## Step through it

Each query takes three steps: find the blocks, ask the tree, then check the two ends.

{% include tech/st-query.html %}

From halfway on, it was AI all the way, and I still don't think I can do this by myself... but I should just keep practicing.

<figure class="post-figure">
  <img src="{{ '/assets/posts/maximize-active-section-with-trade/accepted.webp' | relative_url }}" alt="LeetCode submission: Accepted, 49 of 49 test cases passed, runtime 322 ms, beats 13.43%">
</figure>

P.S. My code beats 13% of other submissions.... it's really really slowww... but.. but.. it's something.
