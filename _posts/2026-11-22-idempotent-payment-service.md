---
title: "Idempotent payment service"
category: project
description: A small payment API I vibe-coded to study payment systems, where a retry never charges twice.
---

I wanted to study how payment systems work, so I vibe-coded a small payment API. The first thing I wanted to get right was this: a retry should never charge twice.

Payment clients retry when a request times out. But a timeout doesn't mean the payment failed. The server may have already created it, and only the response got lost. If the API creates a new payment every time, the customer pays twice.

So every request carries an `Idempotency-Key`, and the server answers like this:

| Request | Answer |
| --- | --- |
| New key | Create the payment, `201` |
| Same key, same body | Replay the first answer, `200` |
| Same key, different body | Reject, `409` |

To tell the same body from a different one, the request is serialized with sorted keys and hashed with SHA-256, so the field order doesn't change the hash.

<figure class="post-figure">
  <img src="{{ '/assets/posts/idempotent-payment-service/terminal.jpg' | relative_url }}" alt="Terminal output: the same key with a different amount returns 409, and ten concurrent requests with one new key give one 201 and nine 200 replays with the same payment ID">
</figure>

The tricky part is two first-time requests at the same moment. Both see no key, and both try to create a payment. Here the database decides. The key is the primary key of `idempotency_keys`, so only one insert can win. The loser's transaction rolls back, payment and all, and it replays the winner's answer.

```java
try {
    return tx.execute(status -> {
        ActionResult result = action.get();
        keys.saveAndFlush(IdempotencyKey.create(
                key, requestHash, result.paymentId(), result.body(), result.status()));
        return new PersistedResponse(result.status(), result.body());
    });
} catch (DataIntegrityViolationException race) {
    return replay(keys.findById(key).orElseThrow(() -> race), requestHash);
}
```

I sent 10 requests at once with one new key: 1 created, 9 replayed, and only one payment ID.

The payment, its "payment created" event and the key are saved in one transaction too (an outbox), so other systems can't miss the event. This was week 1 of a 3-week plan. Sending those events to Kafka and load testing are still to do.

Git: <https://github.com/joonselim/idempotent-payment-service>
