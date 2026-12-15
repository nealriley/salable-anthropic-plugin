# Reports app

The app you build in the [Use Salable](../../docs/labs/README.md) track. It starts as a free monthly report behind sign-up and login. Each lesson adds one part of Salable.

```sh
node examples/reports-app/server.mjs
```

Open the address it prints. In Codespaces that is `https://<codespace>-4318.app.github.dev`. Keep the port **private**, so only you can open it.

## What is already here

- **Accounts.** Email and password, hashed with scrypt and a salt for each user. Accounts are stored in `.data/users.json` (mode 0600, git-ignored). Five wrong passwords lock that email for a minute.
- **Sessions.** A random ID in an HttpOnly, SameSite=Lax cookie, held in memory. It is `Secure` and host-only over HTTPS. Restarting the app signs everyone out.
- **Form protection.** A POST is accepted only from this app's own origin, and never when the browser reports it as cross-site. Behind the Codespaces proxy, the app's own origin arrives as `http://localhost:4318`, which is also accepted. Other sites' origins pass through the proxy unchanged and are refused.
- **IDs.** Each account gets an ID such as `user_Ab3…`. That ID, never the email address, is what Salable will see as the owner or grantee.
- **The export decision is made on the server.** `/export.csv` asks the `billing` module, which later lessons supply. Without it the export is free, and that is how the track begins.

## Settings

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `4318` | Port, bound to 127.0.0.1 only |
| `APP_ORIGIN` | Codespaces address, else `http://127.0.0.1:4318` | The address in your browser. Stripe returns the buyer here |

This app is for learning. Before you deploy something like it, add persistent sessions, email verification, password reset and rate limiting at the edge.
