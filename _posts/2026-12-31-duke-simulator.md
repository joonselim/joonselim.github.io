---
title: "Duke Simulator"
date: 2026-12-31 12:00:00
category: project
description: "Vibe coded a 3D Duke campus, and it was way too slow"
---

Campus simulators were kind of a trend. I saw [UNSW Simulator](https://unsw-simulator.vercel.app/) and wanted the same thing for Duke, so I pretty much copied the idea and vibe coded it with AI for about three days: [duke-simulator.vercel.app](https://duke-simulator.vercel.app)

<figure class="post-figure">
  <video poster="{{ '/assets/posts/duke-simulator/demo-poster.jpg' | relative_url }}" autoplay muted loop playsinline style="width: 100%; display: block;" aria-label="Duke Simulator: flying past Duke Chapel as a bird, talking to students, riding a bike, racing golf carts and playing tennis">
    <source src="{{ '/assets/posts/duke-simulator/demo.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

---

## Map

The first version took about 20 minutes. The map data is from OpenStreetMap, so all the buildings were in the right places, but it didn't look like Duke at all.

I said I didn't like the buildings and asked it to research more and make them more real. The stone got better, but it still wasn't Duke. "More real" doesn't really say what's wrong. So I gave it four campus tour videos, and when the quad was still wrong, I picked one part (40:10, about two minutes) and asked it to compare that with what it made. Then it could see the differences, like the trees, the paving stones and the windows.

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/map-from-above.gif' | relative_url }}" width="660" height="316" loading="lazy" style="width: 100%; height: auto; display: block;" alt="The whole map from straight above, moving down to West Campus, over to East Campus, and back out">
</figure>

Fuqua and the law school were weird in a different way. Turns out the map only had one outline for each, so the whole building came out as one flat box. For Fuqua it found the floor plans, traced the satellite photo, and split the building into 12 parts with different heights. That one came out really well, so I asked it to check every building like that. There are more than 450 of them and I can't explain them one by one, but I could point at Fuqua and say do it like this.

Most of the outlines were actually fine. What was missing was the heights, and a few buildings that weren't on the map at all.

---

## Reference

Then I saw [Miami OH Simulator](https://miamiohsimulator.com/), and it looked much better than mine. I asked the AI to analyze it first and not copy anything yet, because I didn't know why it looked better. If it was a different engine, there was not much I could do.

It was the same engine (three.js). They just made a lot more, like roofs from aerial survey data, leaves on the trees, and small things on the street. So I could pick what I wanted. I added the ground, the props and the building details first and measured the speed, and then did the trees and measured again. Trees looked like the expensive part, and if I added everything at once I wouldn't know what made it slow.

I also copied their web swinging. I kept fixing it and it never felt right, so I deleted it.

---

## Character

For the Blue Devil I kept asking for more detail. He has a pointy chin, so I asked for the chin. Later there was a rounder one with thumbs and blinking eyes, and I still didn't like it.

I could keep saying no, but I couldn't say what I wanted instead. So I told it to stop and go study other games. One thing it brought back was that the character is mostly seen from behind, and pretty small, so the overall shape matters more than the face. And we had been working on the face.

So I threw it away and started again in low poly. It still looked different from [KayKit](https://kaylousberg.itch.io/kaykit-adventurers), and I asked why. It was the proportions. Their heads are as big as the body, with short thick arms and legs, and mine was still shaped like a person.

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/character-evolution-polygon.gif' | relative_url }}" width="900" height="450" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Three versions of the character walking side by side">
</figure>

After that I kept changing it, looking at how many polygons it had to render and whether it felt playable (totally my own judgement).

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/character-motions-wireframe.gif' | relative_url }}" width="1000" height="680" loading="lazy" style="width: 100%; height: auto; display: block;" alt="The Blue Devil character as a wireframe: walking, running, jumping, cheering, waving, dancing, roaring and sitting">
</figure>

---

## Movement

There are mini games, but most of the time it's just walking around, so I wanted that part to feel good. I asked it to study how open world games work, and then the Super Mario 64 code.

From the open world part I got a dotted line on the ground that leads to the next quest. I tried it and deleted it right away. It also said there should be a landmark that can be seen from far away, but the chapel already does that.

Mario was more useful. He jumps higher when he's running, a short press is a small jump, and footsteps follow the animation and not a timer. They're all small things, but I added all of them, and the double jump too ([moves](https://mario.fandom.com/wiki/Category:Moves_in_Super_Mario_64)).

---

## Speed

It got slow more than once. The very first version was 14 fps because of five street lights. Then it was shadows. Each time I fixed that one thing, kept adding more (students, cars, a bus, bears in the forest), and it got slow again. At some point I saw 24 fps.

So this time I asked it to read all the code first and not fix anything yet. I didn't want to fix one more thing and have it come back.

It was mostly the same problem everywhere. It didn't care about distance. About 380 students were moving every frame, even the ones on the other campus. Trees were drawn up to 1 km away. Just standing on the main quad was about 4 million triangles, and a lot of them were things I couldn't even see.

Now far things are simpler, and very far things are not drawn. Students turn into plain boxes, and most of the 54,000 trees are pretty much green lumps.

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/trees-wireframe.gif' | relative_url }}" width="1000" height="440" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Wireframes of three trees turning around">
</figure>

Cars were different. They don't have many triangles, but each one was a bunch of small pieces, and every piece is a separate request to the GPU. So I merged them.

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/cars-polygon.gif' | relative_url }}" width="1000" height="560" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Six cars turning around with their polygon edges drawn">
</figure>

Some of this work moved to the loading screen, so loading went from 5.2 to 6.6 seconds. I was okay with that. Waiting a bit longer once is fine, but lagging in the middle of a game is not.

---

## Shadow

Shadows were the confusing one. It was 65 fps with shadows and 162 without, because everything gets drawn one more time from where the sun is. The sun barely moves, so they were changed to update only once every three frames, and it went up to 108.

But later it felt slow again, and when I asked for the fps it was still over 100. Both were kind of right. Two frames were fast and the third one had to do all the shadows, so the average looked good and every third frame was late. The average was around 90, but the slowest 1% was around 35, and that's the part I was feeling.

So now shadows update at a steady pace, with much less in them. Small things don't cast shadows, and trees only do when they're close. After that I looked at the slowest frames and not the average.

---

## Phone

I thought it was done, and then it didn't even load on my phone. It took me a while to optimize it, but at last it worked : )

<figure class="post-figure">
  <img src="{{ '/assets/posts/duke-simulator/chapel-wireframe-to-finished.gif' | relative_url }}" width="560" height="597" loading="lazy" style="width: 100%; height: auto; display: block;" alt="Duke Chapel filling in from wireframe to finished">
</figure>

---

It's still 2.2 million triangles on the quad, which is a lot, but it stays around 60 fps or higher on my Mac now, even in the slow moments.
