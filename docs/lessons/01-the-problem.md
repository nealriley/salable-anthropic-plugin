# Lesson 01 — Who gets the download?

[Build index](../../README.md) · Git tag `lesson-01` · No setup required

## The first support ticket

Imagine you maintain a small reporting app. Anyone who signs in can read monthly totals. The CSV download contains the same numbers in a form people can import into a spreadsheet. You're considering a paid plan.

> Everyone who signs in can read the monthly report. I want to charge £10 a month for CSV downloads. Help me design this with Salable. Don't change anything yet.

Now imagine the first ticket after launch.

> Alex paid for Pro yesterday. I work with Alex. Why can't I download our report?

You could spend an hour tracing a perfectly good payment. First you need to know whether Sam was supposed to get access.

## Try it before reading on

Write down the first question you'd ask the developer. Then decide what the app should do when Alex and Sam each open the CSV URL directly. Assume they belong to the same workspace and have separate logins.

Keep your answer. We'll use this request again when we evaluate our first Skill.

## Work through the decision

My first question would be **“Does £10 buy downloads for the person who pays, or for everyone in their workspace?”**

| What the developer means | Alex pays | Sam pays nothing | Monthly total |
| --- | --- | --- | --- |
| A personal subscription | Alex can download | Sam can read the report but cannot download | £10 |
| A subscription covering the workspace | Alex can download | Sam can download while a member of that workspace | £10 |

The first invoice looks identical. The answer to the support ticket changes completely. For the workspace offer, we'd also need to decide who maintains the membership list and what happens when someone leaves.

Let's take the personal offer forward. Assume the developer confirms that the payer and the person receiving access are the same signed-in user. We'll call the plan **Pro** and propose **CSV export** as its first entitlement, the right to perform a particular action. The developer has asked for advice only.

## What a useful answer looks like

> Pro would cost £10 per month for one person. Everyone who signs in could still read the report. When someone requests the CSV, the server would use their signed-in identity to check whether they have CSV export access. Alex's purchase would leave Sam's access unchanged. Would you like to review how this fits your existing sign-in and download code?

This answer makes a promise we can test. Hiding the download button alone would leave the direct URL unprotected.

| Request | Expected result for our personal offer |
| --- | --- |
| Alex or Sam reads the report while signed in | Show the report |
| Alex requests the CSV before buying | Deny the download |
| Alex requests it with an active export grant | Return the CSV |
| Sam opens the same URL while Alex has access | Deny the download |
| Someone opens it while signed out | Require sign-in and return no CSV |

These are expected outcomes for a fictional app. No request has been sent, payment taken or access check run.

## What belongs in a plugin?

The reusable lesson is to identify the payer, the beneficiary and the protected action before proposing a price. Another app might sell a private dashboard or a team export. It can reuse the question even though its routes and login code differ.

- A [Claude Code Skill](https://code.claude.com/docs/en/skills) can carry the questions and review steps. We'll keep the answers specific to each developer's app.
- A [Claude Code plugin](https://code.claude.com/docs/en/plugins/overview) can distribute that Skill and, later, the configuration for connecting to Salable's hosted MCP tools.
- The application must still enforce the decision when it serves a file. Salable's [entitlement check guide](https://salable.app/docs/check-entitlements) explains how to identify the beneficiary for that check.

## Check your answer

Compare your answer with the two offers above. Can you explain why Sam gets different results at the same price? Did you leave the report free, cover the direct URL and respect the request to make no changes?

For another run, change just one detail. The developer says, “£10 covers everyone in the workspace.” Keep the price fixed. Rewrite the expected result for Sam, then consider what should happen after Sam leaves. If your test still passes when a former member can download a new report, it needs another case.

## Next lesson

We'll create the smallest plugin Claude Code can load locally. That gives us a way to check packaging before we start judging the quality of Claude's advice.
