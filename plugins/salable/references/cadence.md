# Price matrix

Write one row for each supported currency and cadence. Use actual configured amounts, never invented exchange rates. Check the default currency is represented and compatible across the items used together. For regional selection, test an unsupported location and the fallback.

| GBP choice | First payment | Next renewal |
| --- | ---: | ---: |
| Monthly at £20 plus £30 setup | £50 | £20 |
| Annual at £200 plus £30 setup | £230 | £200 |

Use recurring prices with an interval and a count. Use nulls for the one-off interval fields. Check each selected charge at the requested cadence and currency, including the setup charge. Confirm whether a repurchase should incur it again. Keep plans separate if they convey materially different benefits.

Validate denomination per currency. Whole yen, pounds and three-decimal currencies differ. Compare decimal major amounts in the offer with the documented units of each response. Never apply a universal factor of 100. Show rounding assumptions before applying a change.

[Salable documentation](https://salable.app/docs/quick-checkout)
