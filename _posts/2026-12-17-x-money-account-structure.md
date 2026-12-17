---
title: "X Money Account Structure"
date: 2026-12-17 12:00:00
category: industry
description: X Money looks like a bank account, but it's a stored value account. What X does and what Cross River Bank does.
---

X Money is now open to all US users, including free accounts ([9to5Mac](https://9to5mac.com/2026/12/16/x-money-all-us-users-apple-pay/)). It holds a balance that earns interest, sends money by X handle, and comes with a Visa debit card that users can add to Apple Wallet.

It looks like a bank account, but it isn't one.

---

## Product

For a simple comparison, here it is next to a basic Chase account.

| | X Money | Chase Total Checking |
| --- | --- | --- |
| Product | Stored value (prepaid) | Checking (deposit) |
| Bank | Cross River Bank | JPMorgan Chase Bank |
| Runs the app | **X Payments LLC** | Chase |
| FDIC insurance | Up to $250,000, $10M with sweep | Up to $250,000 |
| Interest | 4% or 6% APY | None |
| Card | Visa debit | Visa debit |

For everyday use, they work the same. But X Money is a prepaid account issued by a bank, so it's closer to a PayPal or Venmo account: the money is at a bank, and the service provider keeps the ledger.

About the interest, it's 4% or 6% APY. Say it's 6%, that's honestly really high. I don't know what magic they used.

Interest is up to 6%, but safe places to put the money, like Treasury bills or the Fed, pay less than that. Claude says X is probably subsidizing the difference to bring users in. And... I think that makes sense.

---

## Roles

{% include figures/x-money-structure.svg %}

(btw, program manager is actually what the [CFPB](https://www.consumerfinance.gov/data-research/prepaid-accounts/search-agreements/detail/621701/) calls X Payments in this structure)

X Payments runs the account side: sign-up, the ledger, support and suspensions. It holds its own money transmitter licenses too, like California's ([DFPI](https://dfpi.ca.gov/regulated_entity/x-payments-llc)).

Cross River Bank holds the money and issues the account and the Visa card. X Payments itself isn't a bank.

Because X runs the account side, an X suspension can reach a user's money. For Child Safety or Violent and Hateful Entities violations, X shuts off Money and returns the balance by check.

A normal bank account, like Chase checking, is one company doing both sides. A bank doesn't need money transmitter licenses, since its charter covers that.

---

## Licenses (money transmission, lending)

To run a product like this, a company needs a money transmitter license (MTL). I also have a remittance service running, Ibiá ([service](https://ibia.app), [blog]({% post_url 2026-11-13-ibia %})), and MTLs held me back a lot. Every state has its own odd requirements, and New York is the toughest. So for Ibiá, we're under [Bridge](https://www.bridge.xyz)'s umbrella for now.

It must have been hard for X too, since it took three years to get MTLs in 47 states ([X Payments](https://money.x.com/en/licenses)). New York was the latest, of course, because again, New York's requirements are the hardest to meet.

Anyway, looking up X Payments (2404946) on [NMLS Consumer Access](https://www.nmlsconsumeraccess.org/EntityDetails.aspx/COMPANY/2404946) shows more than MTLs. I found something odd. Starting this year, X suddenly began getting lending licenses too, six so far.

<figure class="post-figure">
  <img src="{{ '/assets/posts/x-money-account-structure/nmls-arizona.png' | relative_url }}" alt="NMLS record for X Payments in Arizona: a Consumer Lender License issued 08/18/2026, above its Money Transmitter License issued 07/07/2023">
</figure>

X already has Cross River to take care of lending products, so it wouldn't need these lender licenses. So getting them suggests X wants to lend directly, without a bank.

My guess is that X is thinking about BNPL, which is popular these days, or small loans based on its own ledger.

## Sources

- [X Money expands to free accounts in the US with Apple Pay support](https://9to5mac.com/2026/12/16/x-money-all-us-users-apple-pay/), 9to5Mac
- [X Money FAQ: account suspensions, 6% APY, physical cards and more](https://9to5mac.com/2026/08/06/x-money-faq-account-suspensions-6-apy-physical-cards-and-more/), 9to5Mac
- [X Money Stored Value Account](https://www.consumerfinance.gov/data-research/prepaid-accounts/search-agreements/detail/621701/), CFPB prepaid agreements
- [X Payments Money Transmitter Licenses](https://money.x.com/en/licenses), X Money
- [X Payments LLC](https://www.nmlsconsumeraccess.org/EntityDetails.aspx/COMPANY/2404946), NMLS Consumer Access
- [X Payments LLC](https://dfpi.ca.gov/regulated_entity/x-payments-llc), California DFPI
- [Compare checking accounts](https://personal.chase.com/personal/checking), Chase
- [X Money 6% rate ceiling](https://teslanorth.com/2026/10/30/x-money-150000-savings-rate-ceiling/), Tesla North
