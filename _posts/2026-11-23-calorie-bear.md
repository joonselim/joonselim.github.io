---
title: "Calorie Bear (publishing an iOS app)"
category: project
description: "My first try at publishing an iOS app: a photo-first calorie and macro tracker, with no account."
---

I wanted to try publishing an iOS app on the App Store, so I made [Calorie Bear](https://apps.apple.com/app/id6763927503). Typing in every meal and creating an account make food logging a chore, so it's an app where you take a photo of a meal and it suggests the foods with their calories, protein, carbs and fat. No account, no login.

<figure class="post-figure" style="max-width: 320px; margin-left: auto; margin-right: auto;">
  <img src="{{ '/assets/posts/calorie-bear/home.jpg' | relative_url }}" alt="Calorie Bear home screen: a bear eating, 383 of 2,190 kcal, protein, carbs and fat, and oatmeal logged for breakfast">
</figure>

The photo is resized to 800px and sent to a vision model, which returns the items per 100 g. You check them and save. The photo itself is not stored.

If you'd rather search, there are about 2 million foods from the USDA database. Plain foods like "egg" or "rice" are ranked above branded products, so the first result is usually the one you want.

Logs are tied to an anonymous ID for each install, so there is nothing to sign up for. And the bear changes its mood as the day fills up: hungry, eating, full, too full :)

Git: <https://github.com/joonselim/food_diet_log>
