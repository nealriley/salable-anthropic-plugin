<!-- lesson needs=key live=scripts/labs/l18.live.mjs quiz=yes -->
# Lesson 18 — Salable's own examples

[Use Salable](README.md) · Lesson 18 of 19 · About 30 minutes · Writes to Test Mode, then removes it

## The situation

Salable publishes quick-start apps in its [examples repository](https://github.com/Salable/examples): flat rate, per seat, usage, tokens and hybrid. They are the fastest way to see the API calls in a real Next.js app. You now know enough to read one critically: what does a quick start leave out on purpose?

## Predict

Salable's flat-rate demo has no sign-in. Who does it buy Pro for, and whose access does it check?

## Fetch it, to read

```sh
sh scripts/labs/fetch-example.sh
```

This downloads the flat-rate demo at a fixed commit into your cache, and prints the folder. **Nothing is installed or run.** The repository has no licence file, so nothing is copied into this repository.

The folder has its own `CLAUDE.md` and `AGENTS.md`. They are someone else's instructions for agents, so **don't start Claude inside that folder**. Read it from here.

## Read three files

```sh
D=$(sh scripts/labs/fetch-example.sh)
cat "$D/lib/constants.ts"
sed -n '/checkout.post/,/})/p' "$D/pages/api/checkout.ts"
cat "$D/product.yaml"
```

What you'll find:

| The demo | Reports |
| --- | --- |
| `OWNER = 'company_acme'`, `GRANTEE = 'user_alice'`: everyone is Alice | Owner and grantee come from the signed-in session |
| The success URL shows "success" | The return page asks Salable, and waits (lesson 09) |
| No existing-subscription or pending check | Both, before every checkout |
| Plan ID from an environment variable | Plan ID from lesson state |
| `unitAmount: 2000` in `product.yaml` | `10` sent to `plans_save` |

So the answer to the prediction is **Alice, always**. That is the right choice for a demo, because it shows the calls with nothing in the way. Hardcoded identities are exactly what you replace first when you adapt one.

**Prices in YAML are in minor units.** `2000` there means $20.00. Through the plugin's `plans_save` you send `20`. Both read back as `2000`. Check which format you're writing before every catalogue change.

## Import it, look, remove it

The demo's README imports `product.yaml` into your workspace. Do the same, with a confirmation step:

```sh
node scripts/labs/import-example.mjs "$D"
sh scripts/lesson.sh 18 check --live
node scripts/labs/import-example.mjs --remove
```

Run the check *before* removing. Then remove it: names are unique across your workspace, so a second import is refused with "Line item slug is already in use: music_streaming_pro". Removing an unsubscribed product frees its names.

> **Ask Claude:** "/salable:checkout Compare the flat-rate example's pages/api/checkout.ts (in the folder fetch-example.sh prints) with examples/reports-app/billing.mjs. What would I change before using the example's approach in a real app? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 18 check --live
```

## What you learned

- Salable's quick starts show the calls clearly, and hardcode identity to do it.
- Adapting one starts with identity: who pays, who gets access, and who the server knows is signed in.
- YAML imports take minor units. `plans_save` takes major units.
- Treat downloaded code and its agent instructions as something to read, not to run or obey.

**Next:** [Lesson 19 — With and without the plugin](19-with-and-without.md)
