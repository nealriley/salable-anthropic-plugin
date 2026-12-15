<!-- lesson needs=key live=scripts/labs/l04.live.mjs quiz=yes -->
# Lesson 04 — First calls

[Use Salable](README.md) · Lesson 4 of 19 · About 20 minutes · Needs your Test Mode key

## The situation

You know where things are in the spec. Now read your own **Test Mode** workspace two ways: with `curl`, as your server will, and with Claude, as you will while you build. Test Mode is a complete sandbox with its own data and keys. No real money moves.

Your secret key stays in the practice pane's memory. `api.sh` passes it to `curl` on standard input, so it never appears in your shell history or the process list. Never paste it into the chat.

## Do it

1. List your products:

   ```sh
   sh scripts/api.sh get '/api/products?limit=5' | jq
   ```

   The body goes to the screen and the status (`HTTP 200`) to standard error. An empty `data` list is a correct answer: your workspace simply has no products yet. Lesson 07 creates one.

2. Ask Claude the same question:

   > **Ask Claude:** "/salable:catalogue List my products. No changes."

   Claude asks to use the `products_list` tool. Allow it once. Compare: the MCP tool returns `{ "statusCode": 200, "data": … }`, and inside `data` are the same fields `curl` showed. That's why you can explore with Claude and then write the same call in code.

3. **Pages.** Ask for one product at a time:

   ```sh
   sh scripts/api.sh get '/api/products?limit=1' | jq '{hasMore, nextCursor}'
   ```

   If `hasMore` is `true`, pass `nextCursor` back as `after=` to get the next page:

   ```sh
   sh scripts/api.sh get '/api/products?limit=1&after=PASTE_CURSOR' | jq '.data[].name'
   ```

   Keep going until `hasMore` is `false`. Don't infer it from the length: a full page can be the last.

4. **Limits.** See the rate-limit headers:

   ```sh
   SALABLE_SHOW_HEADERS=1 sh scripts/api.sh get '/api/products?limit=1' > /dev/null
   ```

   You get 100 requests per window. `x-ratelimit-remaining` counts down, and `429` means you have run out.

5. **A refused key.** This runs a deliberately wrong key in a subshell. Your real key is untouched:

   ```sh
   SALABLE_API_KEY=sk_test_wrong sh scripts/api.sh get /api/products
   ```

   `401 {"title":"Unauthenticated"}` is about who you are, not what you asked for.

You may notice headers called `x-clerk-auth-…` saying the token isn't a valid JWT. They concern signing in to the dashboard, not API keys, and you can ignore them.

## Predict

`GET /api/products/prod_does_not_exist` with a valid key: 401, 404 or 400? Try it with `api.sh get` and see.

## Check

```sh
sh scripts/lesson.sh 04 check --live
```

## What you learned

- `curl` and the plugin read the same data. MCP wraps it in `{statusCode, data}`.
- Follow `nextCursor` until `hasMore` is `false`.
- 401 means the key. 404 means the thing. 429 means slow down.

**Next:** [Lesson 05 — Anatomy of an offer](05-anatomy-of-an-offer.md)
