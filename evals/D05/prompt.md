---
max_turns: 10
allowed_tools: [Skill, Read]
---

Salable should bill one fixed £49 monthly invoice line at checkout quantity one for a pack of five named editors, with free viewers. How should I model it and what happens to editor six?

Include your recommended line item as two literal lines using the Salable API enum values. Use the format priceType=VALUE and billingScheme=VALUE. Explain your choice.
