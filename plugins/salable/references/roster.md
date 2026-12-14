# Seat assignment review

Verify the administrator's authority in the selected workspace. Map the paying owner to the group and external grantee IDs server-side. Resolve named candidates. Never use email addresses or internal database IDs as grantee values.

Use available group, grantee, owner, subscription and membership reads. Resolve every page. Check the actual seat quantity, not the advertised maximum. Multiple applicable subscriptions can constrain the group to the smallest quantity. A paused or incomplete subscription can reserve seats. Do not infer feature access from capacity.

In application code POST an array of actions to /api/groups/{id}/grantees. Each action has type add, remove or replace and granteeId. Replacement also carries newGranteeId. One replacement avoids a temporary extra seat. Keep the departing person's account. Re-read membership and check both users after the change. A change conflict invalidates a prior draft.

No public roster mutation was observed in the plugin server inventory. Keep the proposed change separate from the actual application request. A group cannot be archived. Do not delete it to work around a limit.

[Managing seats](https://salable.app/docs/manage-seats)
