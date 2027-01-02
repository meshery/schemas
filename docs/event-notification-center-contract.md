# Event Notification Center visibility contract

`showInNotificationCenter` on `schemas/constructs/v1beta3/event` (`EventPayload`,
`Event`, and `EventResult`) declares whether a recorded event is eligible to
appear in the Notification Center (tracking [meshery/meshery#11982](https://github.com/meshery/meshery/issues/11982)).

## Field definition and backward compatibility

| Property | JSON tag | DB column | Go type | Required |
| --- | --- | --- | --- | --- |
| `showInNotificationCenter` | `showInNotificationCenter,omitempty` | `show_in_notification_center` (`Event`, `EventResult`) | `*bool` | No |

- **Omitted means `true`.** Existing producers and stored rows written without
  `showInNotificationCenter` remain eligible for Notification Center display. No
  OpenAPI `default` is declared on `EventPayload`, `Event`, or `EventResult`
  so omitted payloads and rows missing the field stay valid and TypeScript types
  keep the property optional.
- **Orthogonal to `visibility`.** `Event.visibility` (`private` or `public`)
  controls unauthenticated public feed eligibility (`GET /api/events/feed`; see
  [event-feed-contract.md](event-feed-contract.md)), whereas
  `showInNotificationCenter` controls Notification Center presentation and live
  alerting.

Before emitting either boolean value in event lists, upgrade readers that
validate against the previous closed `EventResult` schema. A single unknown
field can cause those readers to reject the entire page. Omit the field
until those readers have upgraded.

## Planned consumer behavior (`meshery/meshery#11982`)

Until downstream consumers release support, servers ignore
`showInNotificationCenter`. Once adopted across MeshKit, Meshery Server, and
Meshery Cloud:

1. **Persistence preserved:** Events with `showInNotificationCenter: false` are
   still persisted in storage for audit/history rather than dropped.
2. **Notification Center queries & counts exclude suppressed events:** Default
   Notification Center listings, severity/unread counters, and event type
   facets exclude rows where `show_in_notification_center = false`. Because the
   column is nullable (`*bool`) and omitted/legacy rows mean `true`, SQL
   filters must keep `NULL` rows included (for example,
   `show_in_notification_center IS DISTINCT FROM false` or
   `COALESCE(show_in_notification_center, true)`) rather than
   `NOT (show_in_notification_center = false)`, which drops `NULL` rows under
   SQL three-valued logic.
3. **No live Notification Center broadcast/toast:** Producers and server publish
   helpers skip live SSE Notification Center broadcasts for suppressed events.
4. **Relationship evaluations:** `EvaluateRelationshipPolicy` sets
   `showInNotificationCenter: false` on `relationship` / `evaluation` events so
   background relationship evaluation traces do not flood the Notification Center.

Tests: `validation/event_notification_center_contract_test.go`.
