---
title: "Audible clips that snap to sentences (interview prep, never used)"
category: project
description: "Changes I wish Audible had, built for an internship application: clips that start and end on a sentence."
---

Audible is an app I really love. For an internship application, I built the changes I wish it had.

Audible's clip editor works in seconds. So a shared clip almost always starts or ends in the middle of a word, and moving a handle by one second is about a 2 mm drag. I tried a few fixes as concept demos.

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <video poster="{{ '/assets/posts/audible-clips/edit-clip.jpg' | relative_url }}" autoplay muted loop playsinline style="width: 100%; display: block; border-radius: 8px; border: 1px solid var(--rule);" aria-label="Demo: tap + Clip while listening, switch between 1 and 2 sentences, then drag the clip handles and watch the waveform zoom in">
    <source src="{{ '/assets/posts/audible-clips/demo.webm' | relative_url }}" type="video/webm">
    <source src="{{ '/assets/posts/audible-clips/demo.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

The main idea is that a clip should snap to a sentence. Tap + Clip, and it picks the sentence you just heard, or the last two. After you let go of a handle, the waveform zooms in, so a 12 second clip is as easy to trim as a long one.

For that, the book needs a list of sentences with their start and end times. So I made a small pipeline: faster-whisper (large-v3) gives a timestamp for every word, and spaCy splits the words into sentences.

```
audio → faster-whisper (word times) → spaCy (sentences) → [{ text, start, end }, ...]
```

Five chapters of Pride and Prejudice (50.5 minutes of audio) became 480 sentences, only 153 KB gzipped. In production, Audible would match the audio against the Kindle text instead of transcribing it, but the idea is the same.

I also tried one more thing in Read & Listen: tap any word, and playback jumps there, like lyrics in a music app. A "Go back" button returns you to where you were.

Stack: Next.js 14, React 18, TypeScript and Tailwind CSS on Vercel for the demos. Python with faster-whisper and spaCy for the sentence pipeline.

Deck: <https://audible-clip-deck.vercel.app>  
Clip edit: <https://github.com/joonselim/audible_clip_edit_modifty>  
Read & Listen: <https://github.com/joonselim/audible_read_and_listen_scroll_modify>
