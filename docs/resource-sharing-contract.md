# Resource sharing contract

Who may view, edit and share a design, view or filter, and the fields that carry
it. The model follows Google Docs: visibility decides who may look, and a
separate list of people and teams decides who may change.

## Rules

| Action | Allowed for |
| --- | --- |
| View a `private` resource | Owner, provider administrator, people and teams it is shared with |
| View a `public` resource | Anyone with the link |
| Edit, at any visibility | Owner, provider administrator, a person or team member named by a live access record |
| Share, or change visibility | Whoever may edit and holds the share permission for the type |
| Share a design whose `editorsCanShare` is `false` | Owner or provider administrator only |

`public` is view-only. `published` lists the resource in the catalog. There is
one kind of grant, edit access; there are no roles or levels. Views and filters
have no `editorsCanShare` setting.

## Contract

| Field or operation | Shape |
| --- | --- |
| `handleResourceShare` request | `ResourceAccessMappingPayload`: `grantAccess` and `revokeAccess` lists of `{actorId, actorType}` with `actorType` `user` or `team`, `notifyUsers`, and, for designs, optional `editorsCanShare` |
| `handleResourceShare` response | The `ResourceAccessMapping` records granted and revoked, or `null` when nothing changed |
| `updateView` request | `ViewUpdatePayload`: every field optional; a field left out keeps its stored value |
| `canEdit` | Optional boolean on design, view and filter reads |
| `canShare` | Optional boolean on single-design reads |
| `editorsCanShare` | Optional boolean in the design file's `metadata` |

`canEdit` and `canShare` are computed by the server for the caller. They are not
columns and are not accepted from clients. Absent means the server did not
report them, which is not the same as `false`.

`editorsCanShare` has no `default` in the schema: designs saved before it existed
carry no key, and **absent means `true`**. Only the owner or a provider
administrator changes it, through `handleResourceShare`. A server keeps the
stored value on every other write to an existing design, and a clone starts
without it. In Go the field is a pointer, so "not set" stays distinct from
`false`.

The writes that take edit access declare a `403` answer for a caller who may not
edit, or may not share.

`ResourceAccessMapping.deletedAt` is `null` or an RFC 3339 timestamp.

## Enforcement status

These schemas describe the contract; they enforce nothing. Server enforcement in
meshery-cloud is planned and tracked in
[meshery-cloud#6177](https://github.com/layer5io/meshery-cloud/issues/6177),
[#6182](https://github.com/layer5io/meshery-cloud/issues/6182),
[#6197](https://github.com/layer5io/meshery-cloud/issues/6197) and
[#5989](https://github.com/layer5io/meshery-cloud/issues/5989). Until a server
implements it, `canEdit` and `canShare` are absent.

Listing the people and teams a resource is already shared with is not yet
modelled here.
