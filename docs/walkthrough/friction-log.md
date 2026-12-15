# Walkthrough friction log

One line per moment of friction during a walkthrough of the [Use Salable](../labs/README.md) track: confusion, waiting, a wrong prediction, a failed check, a permission prompt, or wording.
Say "feedback: …" at any point and Claude adds it here. Never paste keys, links, codes or account data.

Severity: **must** (blocks or misleads), **should** (slows or confuses), **later** (polish).

| Lesson | Step | What happened | Severity | Proposed fix | Status |
| --- | --- | --- | --- | --- | --- |
| 01 | Step 1, Claude types `app.sh start` | The pane still held an unrun command from an earlier demo, so the new text was appended to it on the same line. The pane was also in copy mode, so clearing it failed. | must | `practice.sh type` now leaves copy mode and replaces the unrun line; new `practice.sh clear`. | fixed |
