---
title: "Duke Simulator"
date: 2026-12-31 12:00:00
category: project
description: "Vibe coded a 3D Duke campus, and it was way too slow"
---

Campus simulators were kind of a trend, so I made one for Duke: [duke-simulator.vercel.app](https://duke-simulator.vercel.app). Well.. I pretty much copied the idea from [UNSW Simulator](https://unsw-simulator.vercel.app/) and vibe coded it with AI.

<figure class="post-figure">
  <video poster="{{ '/assets/posts/duke-simulator/demo-poster.jpg' | relative_url }}" autoplay muted loop playsinline style="width: 100%; display: block;" aria-label="Duke Simulator: flying past Duke Chapel as a bird, talking to students, riding a bike, racing golf carts and playing tennis">
    <source src="{{ '/assets/posts/duke-simulator/demo.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

But it was way slower than I thought. I even saw 24 fps.

The first version I ported just had too much to render, both the trees and the characters. And it wasn't really dropping things by distance either, so it was drawing stuff on the other side of campus that I couldn't even see. It was about 4 million triangles just standing on the main quad. That's too much for Chrome.

So I fixed it a bit. I looked at [r/blenderhelp](https://www.reddit.com/r/blenderhelp/), low poly characters like [KayKit](https://kaylousberg.itch.io/kaykit-adventurers), and Super Mario 64 (I took some [moves](https://mario.fandom.com/wiki/Category:Moves_in_Super_Mario_64) from it too).

---

## Character

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/character-evolution-polygon.gif' | relative_url }}" width="900" height="450" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Three versions of the character walking side by side">
</figure>

I kept changing the character, looking at how many polygons it had to render and whether it felt playable (totally my own judgement).

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/character-motions-wireframe.gif' | relative_url }}" width="1000" height="680" loading="lazy" style="width: 100%; height: auto; display: block;" alt="The Blue Devil character as a wireframe: walking, running, jumping, cheering, waving, dancing, roaring and sitting">
</figure>

The character is mostly rounded boxes, and rounding the corners is what makes it heavy. A plain box is 12 triangles, but a rounded one is 300. That's fine for one character, but there are hundreds of students walking around. So now they turn into plain boxes when they're far, and when they're really far, they're not drawn at all.

---

## Map

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/map-from-above.gif' | relative_url }}" width="660" height="316" loading="lazy" style="width: 100%; height: auto; display: block;" alt="The whole map from straight above, moving down to West Campus, over to East Campus, and back out">
</figure>

Same for the map. There are 54,000 trees, so only the close ones are proper trees now, and the rest are pretty much green lumps.

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/trees-wireframe.gif' | relative_url }}" width="1000" height="440" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Wireframes of three trees turning around">
</figure>

I also cut the map into squares, so lamps and fences in the far ones are skipped.

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/cars-polygon.gif' | relative_url }}" width="1000" height="560" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Six cars turning around with their polygon edges drawn">
</figure>

Cars and picnic sets were made of a bunch of small pieces, and each piece is a separate request to the GPU. So I merged each one into a single piece.

---

## Shadow

This one took a while. With shadows on it was 65 fps, and with shadows off it was 162. To make shadows, everything gets drawn one more time from where the sun is, so all the buildings, parked cars and lamps were drawn twice.

The sun barely moves, so at first I updated the shadows only once every three frames. The average fps went up, but it still felt choppy, because every third frame was the slow one. So the real fix was putting less into it. Small things don't cast shadows anymore, and trees only cast one when they're close. Now it's light enough to update about 30 times a second.

---

## Screen

Some of it wasn't even 3D. The buttons had a blurry glass background, and since the game behind them keeps moving, the browser had to blur it again every frame. I just made them a plain see-through navy.

There's also an effect that darkens the corners, like where a wall meets the ground. It makes everything look less flat, but it was calculated for every single pixel on a Retina screen. It's soft anyway, so now it's calculated at a lower resolution.

---

## Loading

The first few seconds were always choppy, because things were being prepared while I was already walking around. Now that happens behind the loading screen. It takes about a second longer, but I think that's better.

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/chapel-wireframe-to-finished.gif' | relative_url }}" width="560" height="597" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Duke Chapel filling in from wireframe to finished">
</figure>

For phones, it took me a while to optimize it, but at last it worked : )

---

It's still 2.2 million triangles on the quad, which is a lot, but at least it doesn't drop to 24 fps anymore.
