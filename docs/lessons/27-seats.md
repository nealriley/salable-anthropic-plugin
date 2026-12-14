# Lesson 27 — Replace an editor at capacity

[Build index](../../README.md) · `lesson-27`

A five-seat pack is full. Alex wants Sam to take one place without paying for a sixth.

## What changed

The [seat example](../../examples/reports/seats.mjs) prepares an API request from a complete trusted roster. All later lifecycle modules are server-side examples exercised independently. The CSV demo keeps its personal subscription.

## Try it

Run `node --test tests/*.test.mjs` from the repository root. Compare adding Sam with replacing the departing member. Look for one replacement action in the body. Try another workspace and an incomplete roster.

## What we verified

Local tests rejected excess capacity, an unverified roster and the wrong workspace. The successful replacement kept the count at five. No group was mutated.

Next we’ll change what an existing subscriber buys.

[Source and further reading](https://salable.app/docs/manage-seats)
