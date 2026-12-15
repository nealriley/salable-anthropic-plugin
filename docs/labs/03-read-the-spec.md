<!-- lesson live=scripts/labs/l03.live.mjs quiz=yes -->
# Lesson 03 — Read the spec from a terminal

[Use Salable](README.md) · Lesson 3 of 19 · About 20 minutes · No Salable key needed

## The situation

Salable publishes its REST API as an **OpenAPI spec**, a single file listing every operation, its parameters and the shape of its answers. It's at <https://salable.app/openapi.yaml>, and you don't need a key to read it. The file is about 800 KB of YAML, too big to read top to bottom, so you'll learn to ask it questions.

`scripts/api.sh` does that with nothing but `sh`, `awk` and `curl`. Its `get` command calls the API too, but only to read. It never writes.

## Do it

In the practice pane:

1. Download the spec:

   ```sh
   sh scripts/api.sh spec
   ```

2. List every operation, then only the ones about entitlements:

   ```sh
   sh scripts/api.sh ops | wc -l
   sh scripts/api.sh ops entitlements
   ```

   Each row is `METHOD  PATH  TAG  SUMMARY`. `{id}` in a path is a placeholder for an ID.

3. Read the operation that answers "may Alex export?":

   ```sh
   sh scripts/api.sh show get /api/entitlements/check
   ```

   Look for three things:
   - **`parameters`:** each has `in` (query, path or header) and `required`.
   - **`responses`:** every status code that can come back.
   - **`$ref`:** a pointer to a shared definition further down the file.

4. Follow the `$ref` for a successful answer:

   ```sh
   sh scripts/api.sh schema CheckEntitlementsSchema
   ```

   An entitlement has a `type` (`entitlement`, `meter` or `token`), a `value` such as `csv_export`, and an `expiryDate`, which may be `null`.

5. Diagnose an error from the spec alone. With only a `limit`, `GET /api/usage-records` answers `400 Validation error`. Find out why:

   ```sh
   sh scripts/api.sh show get /api/usage-records | grep -B1 -A2 "required: true"
   ```

6. Find how a write is protected from being repeated:

   ```sh
   sh scripts/api.sh show post /api/usage/record | grep -A3 idempotency
   ```

## Predict

The check lists `404` among its responses, described only as `Not found`. Write down when you think a 404 happens. Lesson 06 tests it.

## Reading tips

- **A response list is a menu, not an explanation.** It tells you what can come back, not when. Test the cases that matter to you.
- **`required: true` is the first thing to check** when you get a 400.
- **The spec is the contract.** The docs at salable.app explain ideas. When they disagree with the spec about the shape of a request, trust the spec. For example, webhook event names are written `subscription_created` in the spec and `subscription.created` in deliveries. Lesson 10 shows both.
- Some reads have side effects. `GET /api/signing-keys` creates a key if none exists, so `api.sh` refuses it, along with any other endpoint that returns secrets.

> **Ask Claude:** "Using scripts/api.sh, which operation would let my server consume one credit, and which of its fields are required?" Claude can read the spec with you.

## Check

```sh
sh scripts/lesson.sh 03 check --live
```

## What you learned

- `ops`, `show` and `schema` answer most questions about the API in seconds.
- Required parameters explain most 400s. Response lists say *what* can come back, not *why*.
- `$ref` points to a shared schema in the same file.

**Next:** [Lesson 04 — First calls](04-first-calls.md)
