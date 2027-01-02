# Diagnostics and anonymous support contract

Schema-side contract for the downstream desktop diagnostics issue #771 (schema step, first in the
issue's sequence). The Cloud and desktop workers build against this
document plus the specs; where they disagree, the specs win and this
document is updated.

## Constructs

- `schemas/constructs/v1beta1/support/api.yml` - `SupportRequest`
  (unchanged), `AnonymousSupportRequest`, `POST /api/support/anonymous`.
- `schemas/constructs/v1beta1/support/api.yml` also declares
  `SupportCaseRequest`, `SupportCaseState` and `POST /api/support/cases`,
  and the case's package upload and status read,
  `PUT /api/support/cases/{caseId}/package` and
  `GET /api/support/cases/{caseId}` (see Support cases below), and
  `PlatformDriftCapture`, the `drift.json` member of a platform-drift
  package (see Platform-drift packages below).
- `schemas/constructs/v1beta1/diagnostics/api.yml` - `FailureDiagnostic`,
  `POST /api/diagnostics/failures`.

## The support drift decision

`SupportRequest` at `POST /api/integrations/support` is NOT reshaped to
match what Layer5 Cloud serves today. Cloud's live route is
`POST /api/webhook/support` with a `memberFormOne` payload
(`server/handlers/webhooks.go`, `server/models/webhooks_payload.go`), and
no `/api/integrations/support` route exists on Cloud master. Per this
repo's source-of-truth rule, the schema is authoritative post-migration:
Cloud adopts `SupportRequest` at `POST /api/integrations/support`
(authenticated, as today) and keeps `/api/webhook/support` as a
deprecated alias for its own UI until that moves. The alias is
deliberately NOT declared here: declaring it would bake the legacy
`memberFormOne` shape into the canonical contract. The drift fix
therefore lands on the Cloud side, not in this repo. Pinned by
`validation/diagnostics_support_contract_test.go`
(`TestSupportRequestUnchanged`).

## Anonymous support

`AnonymousSupportRequest` is `SupportRequest` plus two optional fields,
spelled out flat rather than composed with `allOf`, so generated clients
expose the fields exactly like `SupportRequest`:

- `email` (`format: email`): only ever sent when the person types it in
  for a follow-up; never inferred from an account, because the request
  may come from a signed-out client.
- `diagnosticId` (`format: uuid`): links the human report to the
  automatic `FailureDiagnostic` for the same incident, when one exists.

"Anonymous" means no signed-in user, not no credential.
`POST /api/support/anonymous` declares the same two alternatives as the
diagnostics route (below): the `X-Client-Key` pre-shared key for a
signed-out client, or a bearer token for a signed-in caller, in which
case Cloud attaches the organization, and only then. A request carrying
neither is a 401. That is what Cloud serves: both routes sit behind
`AuthWithClientKeyOrSessionMiddleware`. An earlier draft declared
`security: []`, which would have produced clients that send no key and
get a 401.

Both operations answer a rate-limit refusal with 429 and a `Retry-After`
header of whole seconds (at least 1), which is declared on the response.

## FailureDiagnostic

- One anonymous, redacted report per occurrence window. The same failure
  is deduplicated per install per day: `firstSeenAt` opens the window,
  `count` (minimum 1) counts occurrences inside it, `occurredAt` is the
  latest occurrence.
- Every object is closed (`additionalProperties: false`), so an unknown
  field is a 400, not a silently widened report.
- `diagnosticId` is client-generated, `format: uuid`. The client, not
  the server, mints it, because the human support request must be able
  to reference it before any server round trip.
- `failure.cause` is a patterned string (`^[a-z][a-z0-9_]*$`), NOT a
  closed enum. New failure causes are named by clients over time, and a
  closed enum would make the server reject reports carrying a cause it
  does not know yet. Consumers must treat an unknown cause as opaque,
  never as an error. The description lists the known causes today (the
  desktop engine's `StoreUnavailable.cause` names).
- `failure.message` is redacted, max 500 characters: only the cause
  sentence survives.
- `failure.code` is a string so numeric and symbolic codes both fit;
  empty when the failure carries no code beyond its cause.
- `client.channel` is a free string, not an enum: channel names are
  release-process values, and a new channel must not make older
  clients' reports undecodable.
- `compat` carries `requiresSchema` and `contractVersion` as strings, so
  dotted versions and plain numbers both fit.
- `installId` is optional and `format: uuid`: a random uuid4 the client
  mints for failure reports alone and keeps on its own. It is never the
  client's `installationId`, an account id or a hardware id, and it is
  omitted entirely when the person has opted out of failure reports.

### Surfaces, context and repeats

- `failure.surface` is `tray`, `popover`, `console`, `service`,
  `extension` (the Chrome extension) or `cli` (a terminal command). The
  addition is backward compatible for the schema, but Cloud must accept the
  two new surfaces before any app sends them: until then Cloud answers 400.
- `failure.context` is optional and closed (`additionalProperties: false`).
  It says where the failure happened, with every field optional and none
  free text: `command` and `platform` (short lowercase names matching
  `^[a-z][a-z0-9]*(-[a-z0-9]+)*$`, at most 32 characters), `driver` (`extension` or
  `cdp`), `route` (`api` or `browser`), `exitCode` (0 to 255),
  `extensionVersion` (dotted numbers, for example `1.4.2`) and
  `browserMajor` (1 to 999). `command` and `platform` are checked for spelling and length only, so a
  client takes them from its own fixed lists, never from arguments or an
  account. A report without it stays valid, so an older
  app's report still validates.
- Repeats: the first occurrence is sent at once; later occurrences in the
  same day are one total. A second `POST` with the same `diagnosticId` is an
  update, not a conflict: the stored report keeps the larger `count` and
  the later `occurredAt` (a delayed retry of an earlier send never moves
  either backwards), keeps everything else, and the server answers 200 with
  `{diagnosticId}`. A repeat is applied only when it matches the stored
  report's `client.kind`, its `installId` when the stored report carries
  one, and the caller's organization when the stored report was sent
  signed in and so carries one (a repeat sent with the client key alone
  has none and is refused; a report first sent with the client key alone
  has none, so none is compared); otherwise the server answers 409 and changes nothing, so a
  reused id cannot inflate another report's `count` or move its
  `occurredAt`. A 409 is final: the client drops that send and never
  retries it from its queue, as it does a 413. Cloud must implement this, and accept the new surfaces,
  before any app sends a repeat; it answers 500 to a repeat until then.
- Context is advisory. The server stores `failure.context` as sent and
  never rejects a report because its context does not fit its surface (for
  example `cli` with an `extensionVersion`): a dropped failure report costs
  more than a stray field. Clients keep pairs honest by building context
  from one allowed-field list per surface. This section owns that list, for
  Cloud and every client: `command`, `platform` and `route` fit every
  surface; `driver` and `browserMajor` fit `extension` and `cli`;
  `extensionVersion` fits only `extension`; `exitCode` fits only `cli`.
  Cloud counts a report once, when it is first stored and never again on a
  repeat, under the UTC day it was stored, by surface and by each context
  field that does not fit, never by report content. It includes that count
  in the product management report that carries the link click
  counts ([`usage-link-clicks-contract.md`](usage-link-clicks-contract.md)),
  so maintainers see exceptions as they arise. That count is a Cloud-side
  figure; it adds no field to the wire.
- The 16 KB body cap, the closed objects and every earlier field are
  unchanged.

## Authentication on POST /api/diagnostics/failures

`security` lists two alternatives: the `X-Client-Key` pre-shared key
(per client kind, per release channel, `<key id>.<secret>`, at least two
valid at any time so rotation never breaks old builds) or a bearer
token for a signed-in caller (organization attached only then). The key
is a speed bump plus a revocation handle, not a strong secret: it ships
in the app and can be extracted. Body cap, strict decode, rate limits,
server-side re-redaction, and 90-day retention are server-side
behaviour owned by the Cloud step, described in the operation text but
not enforceable from this repo.

## Responses

Both operations declare what Cloud's handlers send
(`server/handlers/diagnostics.go`); the contract test pins each code set.
The exceptions are the repeat's `200` and `409` on `submitFailureDiagnostic`,
which Cloud does not serve yet (see [Serving status](#serving-status)).

| Code | `submitFailureDiagnostic` | `submitAnonymousSupportRequest` |
| --- | --- | --- |
| Success | `201 {diagnosticId}` - the client's id, or one the server generated; `200 {diagnosticId}` - a repeat of an id already stored, merged to the larger `count` and later `occurredAt` | `200 {status: "received", diagnosticId?}` |
| 400 | MeshKit error: invalid or unknown field, wrong client kind | MeshKit error |
| 401 | `{message}`: no session and no valid client key - rotate the key, this is not an expired session | same |
| 409 | MeshKit error: a repeat whose `client.kind` does not match the stored report, or whose `installId` differs from or omits the one the stored report carries, or whose organization differs from or is absent from the one a signed-in stored report carries; nothing changed, and the client drops that send | - |
| 413 | MeshKit error: body over 16 KB - do not retry the same body | same |
| 429 | MeshKit error plus `Retry-After` (whole seconds, at least 1) | same |
| 500 | MeshKit error | MeshKit error |
| 502 | - | MeshKit error: the support webhook forward failed - retry later |
| 503 | MeshKit error: diagnostics store not configured - retry later | - |

`AnonymousSupportRequest` is closed (`additionalProperties: false`), like
`FailureDiagnostic`, because the same strict decoder serves both.

## Serving status

The schema was declared first, then Cloud implemented it:
layer5io/meshery-cloud#6330 serves both operations
(`server/handlers/diagnostics.go`). Where this contract and the handler
disagree, the handler's wire wins, and the schema is corrected to match.
The repeat merge (200), the 409 for a repeat that does not match, the
`extension` and `cli` surfaces and the count of context that does not fit
its surface are declared here but are not yet served; they are Cloud obligations under
[Surfaces, context and repeats](#surfaces-context-and-repeats).

## Support cases

`POST /api/support/cases` (`createSupportCase`) creates a durable case, the
route the Blowhorn Support dialog and engine send to. Layer5 Cloud served it
before it was declared (`server/handlers/support_cases.go`,
`server/support/types.go`); this schema now owns the contract and Cloud and
the engine use the generated `SupportCaseRequest` instead of their own
hand-written payload structs.

- Auth is the same two alternatives as the anonymous route: `X-Client-Key`
  or a bearer token. A signed-in caller is attributed; a client-key caller
  is not.
- The body is closed. Required: `caseId` (client-minted uuid, so a retry
  replays the same case), `reason` (`issue`, `feedback`, `product`,
  `pricing`, `connect`), `message` (at most 20000 characters) and
  `contactPreference` (`anonymous`, `reply`, `fix-update`). `email` is
  required unless the preference is `anonymous`, which Cloud cannot express
  in a type, so it is stated in the field text.
- `packageSha256` is optional. Omit it for a case sent with no diagnostics
  package; such a case ends in `submitted` with no upload. A case that names
  a package ends in `awaiting-package` until it arrives.
- `appVersion` is optional, an opaque label of 1 to 64 characters naming the
  build that sent the case. It exists so a case with no package still says
  which version it came from. Cloud decodes the body without rejecting
  unknown keys today, so a client that sends `appVersion` before Cloud reads
  it is not refused; Cloud adopting the field is a follow-up in that repo.
- `kind` is optional, `user` (the default when omitted) or `platform-drift`.
  `platform-drift` marks an automated platform-drift diagnostic case rather
  than a person's request.
- `driftFingerprint` is optional, 64 lowercase hex characters (a SHA-256). It
  identifies a platform-drift incident so Cloud can deduplicate issues. The
  schema does not tie it to `kind`: a `platform-drift` case without one, or a
  `user` case with one, validates, and the server decides what to do with it.
- The creation proof is the `X-Support-Creation-Proof` header (64 lowercase
  hex), never a body field, so body-capturing request logs never hold it. It
  is a random secret the client generates once per case and keeps, never a
  hash of the case's content, which would make the case's token reproducible.
- The proof header is required to create a case and optional on a replay.
- 201 (`SupportCaseCreated`) always carries the `managementToken`; a replay with the same proof answers
  200 with it again, so a client that lost the 201 recovers; a replay with
  another proof or none answers 200 without it. The same `caseId` with
  different content is 409.

### Package upload and status read

After creating a case, the client uploads its diagnostics package with
`uploadSupportCasePackage` (`PUT /api/support/cases/{caseId}/package`) and
follows it with `getSupportCaseStatus` (`GET /api/support/cases/{caseId}`).
Cloud serves both from `server/handlers/support_cases.go`; the shapes here
are what those handlers write.

- The `managementToken` from the create answer, sent as the
  `X-Support-Case-Token` header, is the only credential. Both operations
  declare `security: []`: Cloud serves them outside the client-key and
  session middleware, so a signed-out client can upload, and a client key
  that ships in an app never proves who owns a case. The token lasts 7 days
  from the case's creation. A client that lost it gets the same token back
  by replaying createSupportCase with the case's `X-Support-Creation-Proof`;
  no replay issues a new token or extends the 7 days.
- A wrong, expired or missing token and an unknown `caseId` answer the same
  403, so neither operation reveals whether a case exists. They declare
  `x-not-found-status: "403"` instead of a 404 they never send (see
  [Response codes](http-api-design.md#http-response-codes)).
- The upload body is the archive itself, a gzip-compressed tar or a zip of
  at most 2 MiB, declared as `application/gzip`, `application/zip` and
  `application/octet-stream`, or a `multipart/form-data` body with exactly
  one file part (`SupportCasePackageFormPayload`). Cloud also takes
  `application/x-gzip` and `application/x-tar+gzip` as gzip and sniffs a
  body with no Content-Type; those aliases are named in the operation text,
  not declared, so generated clients offer one name per format.
- `X-Content-SHA256` is required, 64 lowercase hex: the digest of the bytes
  sent, which must match the case's `packageSha256` when it declared one.
  Cloud lowercases it before comparing; the schema is stricter and takes
  only lowercase, so generated clients send that form. A missing value, one
  that is not 64 hex characters, or a mismatched digest is 422, as is an
  archive whose members fail Cloud's re-validation. 409 is a digest that
  disagrees with the declared one, or a different archive after one is
  stored. 413 is over 2 MiB, 415 a body that is not one of the two formats.
- Sending the same archive again answers 200 with the stored
  `SupportCasePackageReceipt` (`caseId`, `sha256`, `state`,
  `packageReference`). Its `state` is `pending` until the case's issue is
  filed and `submitted` after; both mean the package is stored. 502 means
  storing failed and 503 that this server has no package storage; both are
  worth a retry later.
- `SupportCaseStatus` is the owner's view: `caseId`, `state`, `reason`,
  `createdAt`, `hasContact`, and `issueUrl` and `packageReference`, which
  are always present and null until they exist. It never carries the
  message or the reply address. The support team's full view,
  `GET /api/support/cases/{caseId}/detail`, is an administrator route and
  is not declared here.
- Limits: 30 uploads per hour per network address and 6 tries per case per
  hour once the token is accepted; 60 status reads per hour per network
  address. A refusal is 429 with `Retry-After`.

Pinned by `validation/support_case_contract_test.go`, which runs the
engine's upload request and Cloud's answers through kin-openapi's request
and response validation.

### Platform-drift packages

A case with `kind` `platform-drift` uploads a package holding `drift.json`
and the scrubbed `dom-snapshot.html` it describes. `PlatformDriftCapture`
in the support construct is the schema of `drift.json`. No operation
carries it: the Blowhorn engine writes it into the package, and Cloud is
to check the archive member against it when the package arrives.
Generated clients get the Go type `support.PlatformDriftCapture` and the
matching TypeScript type.

- It is defined first in the Blowhorn engine's own schemas
  (`schemas/components/schemas/files/PlatformDriftCapture.yaml`) and is
  published here so the engine and Cloud can read one contract. It matches
  that schema field for field: the same properties, required fields, enum
  values and patterns, and the same bounds except the two limits named
  below, which only this schema has. The engine's `const` values (`schema`,
  `domSnapshot.file`) are one-value enums here, because OpenAPI 3.0 has no
  `const`; they accept and refuse the same documents.
- Required: `schema` (`blowhorn.platform-drift/v1`), `fingerprint`,
  `capturedAt`, `platform`, `action`, `cause`, `selectorFileSha256`,
  `engineVersion`, `page` and `ladderTrace`. `command`, `page.urlBefore`,
  `page.urlAfter` and `page.navigationStatus` are optional: the engine
  leaves them out when it could not read them.
- `action` is one of `login_check`, `navigate`, `compose`, `submit`,
  `post_submit`, `read_back`, `read` or `other`. `cause` is one of
  `clicked_unread`, `locator_miss`, `ambiguous_locator`, `unexpected_url`,
  `read_back_miss`, `login_wall` or `other`. `driver` is `extension`,
  `cdp` or `unknown`.
- `selectorFileSha256` is 64 lowercase hex characters or `unavailable`,
  for a platform the engine has no selector file for. `fingerprint` is
  the value the case sends as `driftFingerprint`.
- `page.title` is at most 512 characters; `domSnapshot.bytes` at most
  524288 (512 KiB). Every object is closed, so a document that names
  `actionStage`, `outcome`, `client.version` or `page.httpStatus`, the
  names an earlier hand-written Cloud check read, is refused.
- `capturedAt` is an RFC 3339 timestamp (`format: date-time`), so a value
  such as `not-a-timestamp` is refused, and the Go type's `CapturedAt` is a
  `time.Time`. The counts `rawBytes`, `replacedCount`, `matchedRung`,
  `totalRungs`, `position`, `matched` and `checked` are each at most
  2147483647, so a count that passes the schema always fits the generated
  Go `int`, on a 32-bit platform too. The engine's own copy has neither
  limit; every capture the engine writes is inside both, because it stamps
  `capturedAt` from its clock and counts rungs, matches and bytes of one
  page.
- Neither consumer reads this schema yet. Cloud still runs its own
  hand-written check of `drift.json` until it moves to this schema, and the
  engine still generates its type from its own copy until it switches to
  the published one. Until the engine switches, a change (a new cause,
  say) lands here and in the engine's copy together. Once both read this
  schema, a new value is added here first and both pick it up from the
  next release.

Pinned by `validation/platform_drift_capture_contract_test.go`, which
checks the field lists and enums, validates a capture as the engine writes
it and the variants above with kin-openapi, refuses the older shape, and
decodes the capture into the generated Go type and back unchanged.
