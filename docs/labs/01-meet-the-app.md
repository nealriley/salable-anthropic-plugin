<!-- lesson live=scripts/labs/l01.live.mjs quiz=yes -->
# Lesson 01 — Meet the app and the support ticket

[Use Salable](README.md) · Lesson 1 of 19 · About 15 minutes · No Salable key needed

## The situation

You look after **Reports**, a small web app. Anyone who signs up can read the monthly orders report. There's also an **Export CSV** link that downloads the same numbers for a spreadsheet.

You want to charge for the export:

> Everyone who signs in can read the monthly report. I want to charge £10 a month for CSV downloads.

By the end of this track Reports will sell that plan, take payment through Salable, and protect the download. First, get to know the app as it is today: everything is free.

## Do it

Work in the **practice pane** on the right. Claude may type a command there for you, but nothing runs until you press Enter.

1. Start the app:

   ```sh
   sh scripts/app.sh start
   ```

   It runs in the background and prints its address. In Codespaces that's `https://<your-codespace>-4318.app.github.dev`. Ctrl+click it, or open it from the **Ports** tab. Keep the port **private**, so only you can open it.

2. **Sign up as Alex.** Any email works, such as `alex@example.test`. Nothing is sent to it. Use a password of at least 10 characters.
3. Read the report, then click **Export CSV**. The file downloads.
4. Open a **private window**, or another browser profile, so you can be a second person. Sign up as **Sam**, `sam@example.test`. Sam can also download the CSV.
5. Back in the practice pane, list the accounts:

   ```sh
   sh scripts/app.sh users
   ```

   Each person has an ID such as `user_Hk3…`. Keep this list handy. These IDs, not email addresses, are what Salable will see.

## Predict

Before reading on, write down your answer to this support ticket. It will arrive soon after you launch:

> Alex paid for Pro yesterday. I work with Alex. Why can't I download our report?

*Should Sam be able to export?*

## Work through it

It depends on what the £10 buys, and only the person selling it can decide:

| If £10 buys… | Alex pays | Sam, a colleague | Who to ask first |
| --- | --- | --- | --- |
| A **personal** plan | Alex can export | Sam reads the report but can't export | "Is this for the person who pays?" |
| A **team** plan | Alex can export | Sam can export while in Alex's team | "Who manages the team, and what happens when someone leaves?" |

The first invoice is the same in both cases, but the answer to Sam's ticket is opposite. That's why the plugin's `/salable:pricing` asks "who receives access?" before it talks about prices.

We'll build the **personal** plan first and add the team version in lesson 12. So the answer to the ticket is: *Sam can still read the report. The export is part of Alex's personal Pro plan.*

Two decisions follow, and you'll build both:

- **Salable is told about the app's user ID** (`user_…`), never the email address. IDs don't change, and they reveal nothing personal.
- **The server decides** whether `/export.csv` is allowed, on every request. Hiding the link isn't protection, because anyone can type the URL.

> **Ask Claude:** "Using /salable:pricing, how would you check whether £10 a month for CSV export should be personal or for a team? Don't change anything."

## Check

```sh
sh scripts/lesson.sh 01 check --live
```

This checks that the app is running and that two people have signed up, then asks three quick questions.

## What you learned

- The same price can describe opposite promises. Decide who receives access before anything else.
- Your app's own user ID is the identity Salable works with.
- Access is decided on the server, not by hiding links.

**Next:** [Lesson 02 — The map of Salable](02-map-of-salable.md)
