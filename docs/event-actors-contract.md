# Event actors contract

An event names at most one person (`owner`) and one system (`systemId`). A
notification that shows every participant of an event - the person, the agent
or machine that acted, the profile it acted as, and each platform it reached -
needs a list. `EventActor` (`schemas/constructs/v1beta3/event/api.yml`) is that
entry, and it is carried in the event's free-form `metadata` under the key
`actors`.

`metadata.actors` is optional. It is a list of `EventActor` objects, in display
order. A reader that finds no `metadata.actors` falls back to `owner` (the
person) and `systemId` (the system), as Meshery UI's Notification Center does
today.

## Why metadata, not a top-level field

`metadata` is an open map that producers and servers already store as sent, so
the list needs no database column and no migration. The named metadata shapes
(`ScheduleCompletedEventMetadata`, the design event shapes) are closed, and
`metadata.actors` sits beside them at the top of `metadata`, so none of them
changes. The public event feed projects only typed metadata keys into `EventFeedItem`
(see [event-feed-contract.md](event-feed-contract.md)), so actors are not
exposed there.

## Shape

| Field | Required | Meaning |
| --- | --- | --- |
| `kind` | yes | What the actor is: the construct name in snake_case where one exists (`user`, `connection`, `profile`), or `agent` or `platform`. Open set. |
| `role` | yes | How it took part: `actor` (who acted), `via` (the profile it acted as), `target` (where it acted). Open set. |
| `id` | no | Identifier in the kind's namespace: a user, connection or profile uuid, or a platform id such as `x`. |
| `displayName` | no | Name to show when the reader cannot resolve `id`. Must not contain `@` (schema pattern), so it is never an email; this also rules out handles such as `@kate`. |
| `iconUrl` | no | Avatar or logo URL. |

The object is closed (`additionalProperties: false`). Actors are display hints
only; nothing in them grants or checks access.

## Conventions

| Actor | `kind` | `role` | `id` |
| --- | --- | --- | --- |
| Person | `user` | `actor` | user uuid |
| Agent or machine (for example a desktop client on a computer) | `agent` | `actor` | the connection id of the machine, when known |
| Troop (a Blowhorn Chrome profile group, a publishing profile) | `profile` | `via` | profile uuid (v1beta3 `profile` construct) |
| Platform (X, LinkedIn, ...) | `platform` | `target` | platform id, for example `x` or `linkedin` |

A Chrome profile has no id of its own; it is named by (app profile, Chrome
directory) within an install. Use the app profile (`profile`) as the troop.

Platform ids are not one enum across constructs (`SchedulePlatform` and
`ContentItemPlatform` spell Hacker News `hn`, `ScheduleCompletedEventMetadata`
spells it `hacker-news`). `EventActor.id` for `kind: platform` stays an open
string; readers tolerate values they do not know.

## Example

```yaml
metadata:
  actors:
    - kind: user
      role: actor
      id: 1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d
      displayName: Kate Lee
    - kind: profile
      role: via
      id: 5b0b1c2d-3e4f-4a5b-8c6d-7e8f9a0b1c2d
      displayName: Acme
    - kind: platform
      role: target
      id: linkedin
    - kind: platform
      role: target
      id: x
```

Sample template: `schemas/constructs/v1beta3/event/templates/event_actor_template.yaml`.
