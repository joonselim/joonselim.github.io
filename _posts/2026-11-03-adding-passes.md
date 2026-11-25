---
title: "Adding passes"
category: wallet-pay
description: How a pass gets into Wallet, and the rules Apple's Human Interface Guidelines set for each way in.
redirect_from:
  - /posts/wallet-notes-02-adding-passes/
---

There are four ways a pass gets into Wallet, and Apple's [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/wallet) have a rule for each one.

{% include figures/adding-passes-ways.svg %}

## One tap

The simplest case is a purchase in your app. Someone buys a ticket, the system shows a sheet with the pass, and one tap adds it.

For things that happen again and again, like checking in for a flight, people can say yes once. After that, new passes are added in the background, and Wallet lets them know.

If someone wants to look at the pass first, the app can show it on its own screen with an Add to Apple Wallet button.

## Made somewhere else

Sometimes the pass is made on a website or on another device. Then the app can suggest adding it the next time people open it. If they say no, it shouldn't ask again.

## Groups

A trip with a connection means two boarding passes. They should be added together, so nobody has to do it twice.

## Button and link

People change their minds, or remove a pass and want it back later. So the Add to Apple Wallet button should appear wherever that pass shows up in the app. Emails and web pages can use the badge.

Once the pass is in Wallet, the app can offer a link that jumps right to it, like View in Wallet.

## What I took away

Add it once, add it together, and never nag. Most of these rules are about getting the pass to people without getting in their way.

{% include figures/adding-passes-rules.svg %}

**Video:** [Wallet Notes 02 on YouTube](https://youtube.com/shorts/g2HgOZN8Gto)
