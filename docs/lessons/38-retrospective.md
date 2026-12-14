# Lesson 38 — Return to the support ticket

[Build index](../../README.md) · `lesson-38`

Does Sam get to download Alex’s report? We can now give two different answers and demonstrate which policy our example actually implements.

## What changed

The [authoring guide](../authoring.md) follows the decisions from the ticket to the release candidate. The [observations](../observations.md) explain why we tightened a grader after it accepted two different billing implementations. For the personal offer Sam remains denied. A team offer would need a scoped assignment.

## Try it

Run `sh scripts/replay.sh` from a full checkout. Compare the direct-download tests at Lessons 24 and 26. Review the fixed-seat case at Lessons 13, 33 and 38. Pick a different developer problem and write the first two checks before designing your own Skill.

## What we verified

The preceding 37 checkpoints replayed successfully from Git archives. The refined D05 case checked both enum fields and the answer. The plugin scored 1.00 and the baseline 0.33 on one trial. Neither history replay nor a judge can establish a payment.

After the final tag we replayed all 38 checkpoints and [completed the test purchase](../test-purchase.md). Sam still could not export after Alex paid. To repeat the exercise, use the [rehearsal checklist](../architecture/rehearsal.md) and the corrected app on main.

[Source and further reading](https://code.claude.com/docs/en/plugin-evals)
