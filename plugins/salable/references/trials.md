# Build a compatibility table

Ask whether any plans must be mutually exclusive. Never infer that from names alone. With explicit confirmation, apply one shared tier tag to each independent exclusive set. A tag per plan would not group the alternatives.

| Pair | Expected if one core offer per owner |
| --- | --- |
| Starter + Pro | Reject or replace after a separate subscription review |
| Starter + Analytics | Allow |
| Pro + Analytics | Allow |

Test the existing subscription and the current cart. One payer may own multiple workspaces, so an owner-level restriction can be wider than intended.

Distinguish trial length (1–730 days for plan save), initial amount due, collection of a payment method and the policy at trial end. For eligible recurring checkout, `paymentMethodCollection` set to `if_required` can avoid collecting a card when nothing is due. A one-off price can invalidate a cardless trial. Ask how access changes on failed collection. An invoice reduced to zero by a discount does not establish a trial. Check coupon versus promotion code eligibility separately.

[Salable documentation](https://salable.app/docs/cart-and-checkout)
