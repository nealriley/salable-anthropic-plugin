# Lesson 33 — Compare behaviour across 29 requests

[Build index](../../README.md) · `lesson-33`

The first five-seat comparison gave two different implementations the same score. Could our rubric tell the difference if the developer explicitly required one invoice unit?

## What changed

The [evaluation suite](../../evals/README.md) pairs outcome and discovery checks. [D05](../../evals/D05/prompt.md) tightens the invoice requirement. [D04](../../evals/D04/prompt.md) tests a cosmetic request. No live MCP tool or scaffold is needed.

## Try it

Start with `sh scripts/evaluate.sh --case D05 --runs 1`. Compare the output with Lesson 13, then inspect the no-plugin answer. Model runs use quota. The full suite is optional and runs 58 model turns or sessions at one trial per arm.

## What we verified

In the one-trial comparison D05 scored 1.00 with the plugin and 0.00 without. D04 invoked no Skill. This is a single observation on a fixed prompt. The full suite can reveal weaknesses that an average hides.

Next we’ll isolate the package, permissions and payment checks in a rehearsal.

[Source and further reading](https://code.claude.com/docs/en/plugin-evals)
