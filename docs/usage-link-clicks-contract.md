# Anonymous link click counts contract

Schema-side contract for the desktop client's anonymous link click counts
(downstream Blowhorn issue 2228). The Cloud and desktop workers build
against this document plus the spec; where they disagree, the spec wins and
this document is updated. It is modeled on the diagnostics contract
([`diagnostics-support-contract.md`](diagnostics-support-contract.md)) and
reuses its client-key authentication.

## Constructs

- `schemas/constructs/v1beta1/usage/api.yml` - `LinkClickBatchPayload`,
  `LinkClickCount`, `POST /api/usage/link-clicks` (`submitLinkClickCounts`),
  and the totals read `GET /api/usage/link-clicks/totals`
  (`getLinkClickTotals`) with `LinkClickTotals`, `LinkClickLinkTotal` and
  `FailureContextMisfitTotal`.
- `schemas/constructs/v1beta3/provider_capability/provider_capability.yaml` -
  `usageEndpoint` on the capabilities document.

The pins live in `validation/usage_link_clicks_contract_test.go`.

## What a count says

A `LinkClickCount` is `{day, linkId, surface, count}`: how many times one
link was opened from one surface on one day on one install. The client sends
one count per day, link and surface. A day with no clicks is not sent.

- `day` is `format: date` (`YYYY-MM-DD`, the client's local day), never a
  time, so a count cannot say when in the day anyone clicked.
- `linkId` is `docs:<key>` for a link the client's documentation table
  names, otherwise `host:<hostname>`. The pattern
  `^(docs:[A-Za-z0-9][A-Za-z0-9._-]*|host:[A-Za-z0-9][A-Za-z0-9.-]*)$` has
  no room for a path, a query string, a fragment, a port or a user name,
  because those can name an account (the platform account names a person
  never agreed to share). A client never sends the URL it opened.
- `surface` is a patterned string (`^[a-z][a-z0-9_-]*$`; the desktop client's values are `popover-link`,
  `console-link` and `console-tip`), not a closed enum,
  for the reason `failure.cause` is one in the diagnostics contract: a client
  names a new surface over time and a closed enum would make the server
  reject a whole batch carrying one it does not know yet. Consumers treat an
  unknown surface as opaque.
- `count` is an integer from 1 to 100000. A zero count is a 400.
- A batch holds at most one count per `(day, linkId, surface)`. Cloud
  rejects a batch that repeats one with a 400 and adds none of it, so a 202
  `accepted` always equals the number of counts sent.
- `day` must fall from 35 days before today up to tomorrow (UTC). Cloud
  rejects a batch carrying a day outside that window with a 400, whole. A
  computer offline for more than 35 days loses the counts older than that.
- Because rejection is whole-batch, one bad count costs every fresh count in
  its batch. Before sending, a client merges counts that share a day, link
  and surface, and drops any count older than 34 days or later than today,
  which leaves a day of margin for `day` being the client's local date while
  the window is UTC. A client that gets a 400 discards that batch and does
  not resend it, since the same body is refused again.

## What a batch says

`LinkClickBatchPayload` is `{installId, client, counts}`. Every object is closed
(`additionalProperties: false`), so an unknown field is a 400, not a
silently widened report. `counts` holds 1 to 40 counts, so a full batch stays well under the 16 KB
body cap (a worst-case valid batch is about 13 KB).

- `client` is `{kind, version, channel}`. `kind` is the closed value
  `blowhorn-desktop`; `version` and `channel` are free strings (channel
  names are release-process values and a new channel must not make an older
  client's batch undecodable).
- `installId` is required and `format: uuid`: a random uuid4 minted once per
  install and reused. It is a stable pseudonymous id, chosen so the count of
  computers that clicked a link can be told from the count of clicks. It is
  never derived from hardware, an account or a name, and Cloud never joins
  it to an account. It may be the same id the failure diagnostics use.
  There is no opt-out variant of the batch: a client with the anonymous
  usage statistics setting off sends no batch at all.

## Product management report

Cloud's product management report, `getLinkClickTotals`, which reads these
counts to show which links and features people use, also carries
`failureContextMisfits`: how many failure reports first stored in the range
have a `failure.context` field that does not fit their surface (see
[Surfaces, context and repeats](diagnostics-support-contract.md#surfaces-context-and-repeats)).
It is read beside the link counts as a measure of user frustration and
feature value. It adds no field to `LinkClickBatchPayload`, and the
failure reports it counts are never joined to a link count.

## Authentication on POST /api/usage/link-clicks

`security` lists one alternative: the `X-Client-Key` pre-shared key (per
client kind, per release channel, `<key id>.<secret>`, at least two valid at
any time so rotation never breaks old builds). **There is deliberately no
bearer alternative**, unlike the diagnostics and support routes. A signed-in
request would let Cloud attach the caller's organization to a count, and a
count must never be tied to an account or organization. A request with no
valid key is a 401, including one that carries only a bearer token. The key
is a speed bump plus a revocation handle, not a strong secret: it ships in
the app and can be extracted. Body cap, strict decode, rate limits, a
bounded retention and storing no client IP address are server-side
behavior owned by the Cloud step, described in the operation text but not
enforceable from this repo.

## Responses

| Code | Meaning |
| --- | --- |
| 202 | `{accepted}`: the number of counts in the batch. A batch is added whole or not at all, so a 202 is never a partial result and a client discards the batch on it. A resent batch is added again |
| 400 | MeshKit error: invalid or unknown field, a repeated day, link and surface, or a day outside the window |
| 401 | `{message}`: no valid client key. Rotate the key |
| 413 | MeshKit error: body over 16 KB. Do not retry the same body |
| 429 | MeshKit error plus `Retry-After` (whole seconds, at least 1) |
| 500 | MeshKit error |

The contract test pins the exact code set and the `Retry-After` header.

## Discovery: usageEndpoint

The capabilities document (`GET /{version}/capabilities`,
`v1beta3/provider_capability`) gains an optional `usageEndpoint` string,
for example `/api/usage/link-clicks`. A client reads the path from there,
like `diagnosticsEndpoint` and `supportEndpoint`. All three are a path
relative to the base URL the document was fetched from: they start with one
`/` and contain no whitespace and no backslash (a second leading `/` or a
`\` makes a URL parser resolve the value to another host). A client resolves
the value against that base URL and sends the `X-Client-Key` nowhere else.
When the field is absent the client sends no counts and keeps no queue for
them. The capabilities document says
new fields arrive with a new `contractVersion`: a provider that advertises
`usageEndpoint` advertises `1.3` or later.

`diagnosticsEndpoint` and `supportEndpoint` are served under contract 1.2
and are declared beside `usageEndpoint`, because the document is closed.

## Reading totals: GET /api/usage/link-clicks/totals

`getLinkClickTotals` lets maintainers read what the counts add up to.

- Security is the bearer token (`jwt`) alone. Only a provider administrator
  may read it; every other caller, signed in or not, gets a 404 identical to
  an unknown route, so the route's existence is not disclosed. A request with
  no valid token is a 401.
- Optional query `from` and `to` are UTC days (`YYYY-MM-DD`, inclusive). An
  absent `from` starts at the earliest stored day, an absent `to` ends at
  today (UTC). A malformed day, or `from` later than `to`, is a 400.
- The 200 body is `LinkClickTotals`:
  `{from, to, clicks, computers, links, failureContextMisfits}`.
  `from` and `to` echo the range the server resolved. `links` holds one
  `{linkId, clicks, computers}` per link with a click in the range.
- `failureContextMisfits` is required and holds one
  `FailureContextMisfitTotal` `{surface, field, reports}` per surface and
  context field with at least one failure report first stored in the range
  (by the UTC day it was first stored; a repeat never counts again) whose
  context carries that field although it does not fit that surface. `surface`
  takes the `FailureDiagnostic` `failure.surface` values; `field` is
  `driver`, `browserMajor`, `extensionVersion` or `exitCode`, the only fields
  that can fail to fit. Entries are ordered by `surface`, then `field`, each
  in ascending character order; the array is empty when there are none. A
  report with two fields that do not fit is in two entries.
- Overall `computers` is `COUNT(DISTINCT install_id)` over the whole range and
  every link. It is not the sum of the per-link `computers`: an install that
  opened two links is one computer overall and one in each link. A consumer
  never adds the per-link figures to get it.
- The read returns no install id, organization or account, and the schema is
  closed so none can be added silently.

| Code | Meaning |
| --- | --- |
| 200 | `LinkClickTotals` |
| 400 | MeshKit error: a malformed day, or `from` later than `to` |
| 401 | No valid bearer token |
| 404 | Not found, including a caller who is not a provider administrator |
| 500 | MeshKit error |

## Serving status

The schema is declared first. Cloud serves both routes in a later step, and
the desktop client sends counts after that; both build against this
contract.
