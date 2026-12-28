# Tenant transactional email contract

Two `v1beta3` constructs let an organization send its own transactional email
through the platform: `tenant_email_template` (the messages an organization
registers) and `tenant_email_message` (sending one, and reading the record of
the send). The platform renders and delivers; the organization owns the
content. Every operation is `x-internal: ["cloud"]`. None carries `x-mcp`:
sending mail is deliberately not an AI tool, and template writes are
administration.

This document is the authority for the rules the OpenAPI descriptions
summarize. A consumer (meshery-cloud) implements them; where it diverges, the
schema wins. The rest of this repo's contract conventions apply
([`schema-authoring-reference.md`](schema-authoring-reference.md)).

## Constructs and operations

| Construct | operationId | Method and path | Success |
| --- | --- | --- | --- |
| `tenant_email_template` | `getTenantEmailTemplates` | `GET /api/orgs/{orgId}/email/templates?page&pageSize` | 200 `TenantEmailTemplatePage` (`pageSize` default 10, max 25) |
| | `getTenantEmailTemplate` | `GET /api/orgs/{orgId}/email/templates/{templateSlug}` | 200 `TenantEmailTemplate` |
| | `upsertTenantEmailTemplate` | `PUT /api/orgs/{orgId}/email/templates/{templateSlug}` | 201 created, 200 replaced |
| | `deleteTenantEmailTemplate` | `DELETE /api/orgs/{orgId}/email/templates/{templateSlug}` | 204 |
| `tenant_email_message` | `sendTenantEmailMessage` | `POST /api/orgs/{orgId}/email/messages` | 201 new message, 200 `deduplicated` repeat |
| | `getTenantEmailMessage` | `GET /api/orgs/{orgId}/email/messages/{emailMessageId}` | 200 `TenantEmailMessage` |

Entities follow the dual-schema pattern: `tenant_email_template.yaml` and
`tenant_email_message.yaml` are the full server-side objects. The `PUT` body is
`TenantEmailTemplatePayload` (no `slug`: the path is the only authority, so no
mismatch exists; no server field). The send body is `TenantEmailSendRequest`.
That one is a command and not an entity payload, so it is named `*Request`, as
`OrganizationSmtpTestRequest` is, and carries no server-generated field.
Neither read model has a `*Payload` twin for a write that does not exist: a
message is created only by a send.

## Credentials and organization scope

- **Templates** need Organization Admin or Organization Owner in the path
  organization. A Provider Admin is admitted too: the gate is the platform's
  organization-administration one (`orgAdminOrOwnerAdmits`), which admits a
  Provider Admin everywhere. Anyone else is refused with 403. A keychain-scoped token is refused on every template route
  (they check no key, so default deny applies), which means a leaked worker
  credential cannot read or change a template.
- **Sending** needs the Send Tenant Transactional Email key, held through a
  token scoped to the Tenant Transactional Email keychain **and bound to the
  path organization** (`TokenCreatePayload.organizationId`; see
  [`token-scoping-contract.md`](token-scoping-contract.md#organizationid-binding-a-token-to-one-organization)).
  A browser session, an unscoped token and a token bound to another
  organization are refused with 403 even when the caller holds the key through
  a role. Binding is required because a key is otherwise held in every
  organization an owner administers.
- **Reading a message** needs the same key in the path organization. The
  organization's administrators (session) and the worker both hold it.
- **The organization is the path's `orgId`**, which must be a concrete UUID.
  `all`, the zero UUID and a malformed value are refused with 400 before any
  gate runs. `X-Current-Orgid`, a cookie or a stored preference is never
  consulted, so a header cannot move a call to another organization.
- A template or message of another organization, and an unknown one, receive
  the same 404.
- **No browser access.** None of these routes answers a CORS preflight or sets
  a cross-origin response header. The routes sit on every host the server
  serves, and nothing reads `Host` or `X-Forwarded-*`.
- Bodies must be `application/json` (415). The send body is at most 64 KiB and
  a template body at most 256 KiB (413).

### Minting the worker credential

An Organization Admin, with a session or an unrestricted token:

```
POST /api/identity/tokens?name=tenant-mail-worker&purpose=Tenant%20transactional%20email
{"keychainIds": ["30dbf0d9-4b55-45ed-b722-5ca23756d0c0"],
 "organizationId": "<orgId>",
 "expiresAt": "2027-12-31T00:00:00Z"}
```

The answer carries the token once. The worker sends
`Authorization: Bearer <token>` to `POST /api/orgs/<orgId>/email/messages`.
`DELETE /api/identity/tokens` revokes it. The token's reach equals its owner's:
if the owner leaves the organization or loses Organization Admin, sends answer
403. A dedicated administrator account for the worker avoids that.

## Rendering

A deliberately small Mustache subset, never a general template engine.

- Tags: `{{name}}`, `{{#name}}`, `{{/name}}`, optional spaces inside the braces,
  `name` matching `^[A-Za-z][A-Za-z0-9_]{0,63}$`.
- Refused at write, naming the construct and its 1-based line and column:
  `{{{`, `{{&`, `{{>`, `{{^`, `{{!`, `{{=`, dotted names, an unclosed `{{`, a
  stray `}}`, a mismatched or unclosed section, sections nested deeper than 4.
- Every placeholder in `subject`, `htmlBody` and `textBody` must be declared in
  `variables`; a name may not be declared twice.
- `{{name}}` is HTML-escaped in `htmlBody` (`< > & ' "`), and inserted as-is in
  `textBody` and `subject`.
- `{{#name}}...{{/name}}` renders the inner part only when the value is
  non-empty. An absent optional variable is empty.
- **Standalone tags.** A section open or close tag (`{{#x}}` or `{{/x}}`) that
  is alone on its line, with only spaces or tabs around it, removes the whole
  line including its line ending. A `{{name}}` variable tag never makes a line
  standalone. The renderer must be tested for both.
- **The subject is a template** (it may be exactly `{{subject}}`), rendered as
  plain text without HTML escaping. A rendered subject containing a CR, an LF
  or any other control character is refused, and it is at most 998 bytes. A
  template `subject` is at most 255 characters.

## HTML checks

The check rejects and never strips: a silent strip changes what the author
wrote and hides the defect. It runs at write time and again on the rendered
HTML. The error names the element, attribute, line and column, never content.

It must **accept** realistic email HTML: a full document with a doctype, head,
meta, title and style, table layout, inline `style` attributes, HTML comments
including Microsoft Office conditional comments
(`<!--[if mso]> ... <![endif]-->`), `img`, and `<a href="{{someUrl}}">` with a
placeholder inside a quoted attribute value. `meta` is accepted except
`http-equiv="refresh"`.

It rejects:

- Elements: `script`, `iframe`, `frame`, `frameset`, `object`, `embed`,
  `applet`, `form`, `input`, `button`, `select`, `textarea`, `base`, `link`,
  `svg`, `math`, `template`.
- Attributes: any `on*`, `formaction`, `srcdoc`, `xmlns:*`.
- URL attributes (`href`, `src`, `action`, `background`, `poster`, `cite`,
  `longdesc`, `usemap`, `dynsrc`, `lowsrc`): after entity decoding and after
  removing whitespace and control characters, the scheme must be `https`,
  `http`, `mailto`, `tel`, `cid` or a `#fragment`. `javascript:`, `vbscript:`,
  `data:` and `file:` are rejected.
- `<style>` elements and `style` attributes containing `expression(`,
  `javascript:`, `@import` or `behavior:`.
- Placeholder positions: a variable may appear in text content (including
  `<title>`) or inside a **quoted** attribute value. A section marker may
  appear only in text content. Nothing may appear in a tag or attribute name,
  an unquoted value, a comment or `<style>`. A raw `<` in text content is
  rejected (write `&lt;`), which closes splices such as
  `<{{#a}}x{{/a}}script>`.
- In a URL attribute a placeholder is one of two things. A **URL variable**
  (a name that, lowercased, ends in `url`) must occupy the whole attribute
  value, and its value is checked as a URL at send. A placeholder that follows
  a static `https://host/` prefix the author fixed is **not** a URL variable:
  the host is the author's, so only the value is constrained, separately: it
  may not contain `://`, may not start with `//` (which would make a
  protocol-relative reference), and may not contain whitespace or a control
  character. The send check applies these constraints to such a value.

`htmlBody` and `textBody` are at most 102400 bytes each. A template holds at
most 50 variables, and an organization at most 200 live templates (409).

### Categories

- `confirmation`: must declare a required `confirmUrl` variable and carry a
  `{{confirmUrl}}` variable tag in `htmlBody` (and in `textBody` when present).
  A `{{#confirmUrl}}` section tag alone does not count.
- `transactional`: no `confirmUrl` rule, and **no rule restricting it to
  previously verified recipients**.

The per-recipient caps, the idempotency rule and every other send check apply
to both categories alike.

## Send checks

Order, each refusal naming the rule and never an address or a value:
credential (403), body (400), repeated key (200), verified from-domain (412),
template (404), recipient (400), variables (400), rendered subject (400),
suppression (a `suppressed` result), limits (429). A token whose standing or
scope cannot be read answers 503 on both message routes.

- **Verified from-domain.** The organization's mail-relay configuration must
  have a verified from-domain (`fromDomainVerifiedAt` set, for the domain of the
  current from address). Without one: 412, nothing recorded or sent. Routing is
  unchanged otherwise: the organization's relay when enabled and healthy, the
  provider's relay when the organization has none, the provider's relay as
  fallback when the organization's relay fails and has not opted out. The
  precondition exists so that the provider's sending reputation cannot be
  borrowed by an organization that has proven control of no domain.
- **Recipient.** One bare address (no display name), at most 254 octets.
  Normalization: surrounding whitespace is trimmed, and the whole address is
  compared case-insensitively (lowercased) for the per-recipient limits, the
  keyed recipient hash and the replay. Delivery uses the trimmed address as
  given.
- **Rendered subject.** A rendered subject over 998 bytes, or holding a CR, an
  LF or another control character, is a 400 request error that names the
  subject and never its value (the variable values come from the caller, so it
  is the caller's input that is at fault). It is not a 500, which stays for
  unexpected failures.
- **Variables.** Names must be declared; required ones present and non-empty;
  no value over its `maxLength` (counted in characters). A variable the subject
  uses may not contain a control character. A **URL variable** (a name that,
  lowercased, ends in `url`) must be an `https` URL with no userinfo, no
  IP-literal host, port 443 or none, an ASCII (IDNA) host, and a host equal to
  or a subdomain of the registrable domain of the verified from-domain (a
  verified `mail.example.com` admits `https://api.example.com/x` and refuses
  `https://example.com.evil.net/`). A **non-URL variable** whose value contains
  `://` is refused, so a text variable cannot inject a scheme-qualified link.
  Only scheme-qualified URLs are refused. A mail client may still auto-link a
  bare host such as `www.example.net` or `example.net/path` in a text variable;
  that residual risk is accepted, because legitimate text variables mention
  bare hosts ("at example.com/download") and refusing hostnames would break
  real templates. A value for a variable that follows a static `https://host/`
  prefix inside an attribute (not a URL variable) may not contain `://`, may not
  start with `//`, and may not contain whitespace or a control character. An **empty** value for an optional URL variable (a client
  turning a `{{#unsubscribeUrl}}` section off) skips every URL check.
- **List-Unsubscribe.** When `variables` carries a non-empty `unsubscribeUrl`, the
  message carries `List-Unsubscribe: <that url>`. An empty `unsubscribeUrl`
  emits no `List-Unsubscribe` header. `List-Unsubscribe-Post:
  List-Unsubscribe=One-Click` is added only when the template's
  `listUnsubscribePost` is true (default false). Marketing mail is unchanged.
- **Suppression.** Only the provider's address-level suppressions (a hard
  bounce, a complaint, a cleaned address or a manual entry) suppress tenant
  mail. A provider-level marketing unsubscribe does not. A suppressed send
  records a `suppressed` message, sends nothing, answers 201 and counts toward
  the organization's quota only. It discloses that the address is suppressed,
  a small cross-tenant signal that is accepted.

## Limits

Counted in the database under a per-organization lock, so they hold across
replicas. For every category:

| Limit | Default |
| --- | --- |
| per organization per minute | 30 (provider-configurable, ceiling 600) |
| per organization per day | 1000 (provider-configurable, ceiling 50000) |
| deployment-wide per day | provider-configurable; may overshoot by the number of concurrent in-flight sends |
| per recipient per organization, 10 minutes | 1 |
| per recipient per organization, 24 hours | 3 |

`failed` messages spend organization quota but not recipient quota, because
nothing reached the recipient. An `unknown` message counts toward the recipient
limits too, because it may have reached the recipient. Over a limit: 429 with a
required `Retry-After` header (the route declares its own 429 response, not the
per-user one); the error names the limit (`org_minute`, `org_day`,
`global_day`, `recipient_10m`, `recipient_day`) and never the address.

## Idempotency

`idempotencyKey` is required, printable ASCII without a space, 1 to 255
characters, unique per organization for 24 hours. A realistic key is
`<slug>:<rowId>:<RFC3339 timestamp>`, for example
`newsletter-confirm:<uuid>:2026-12-04T08:15:30.123456+00:00`, and can run past
200 characters. It is not the generic `Idempotency-Key` header: that one is
keyed per user, and a worker credential has no stable user-scoped key space.

Any repeat of a key within 24 hours whose first record is not `failed` is not
an error and not a conflict. It answers **200** `deduplicated` with the
original record, **whatever the repeat's body** (`templateSlug`, `to` and
`variables` may all differ, as when a retry regenerates a signed URL or a
timestamp). There is no 409 and no 422 on this route.

| Situation | Answer |
| --- | --- |
| Repeat of a key whose first record is `sent`, `suppressed` or `unknown` | 200 `deduplicated`, `originalStatus` the first record's status, with its `messageId`, `route`, `smtpMessageId`, `serverReply`, `createdAt`. Nothing is sent. |
| Repeat while the first send is still in flight (`sending`) | 200 `deduplicated`, `originalStatus` `sending`. |
| First record `sending` for more than 5 minutes | Reads as `unknown`: 200 `deduplicated`, `originalStatus` `unknown`. |
| The earlier message `failed` | The key is released: the retry is processed as new. |
| 24 hours after the first send | The key is free. |

A replay survives an edit or deletion of the template since the first send. An
`unknown` message is never sent again automatically, holds its key and counts
toward the recipient limits, so a retry never mails twice.

## Result and record

A send answers **201** for a new message, including `failed`, `suppressed` and
`unknown`: a delivery refusal is an outcome and not a request error, and a
record exists either way so the worker can read it with
`getTenantEmailMessage`. A repeat of a key is **200**.

Both answers are a `TenantEmailSendResult`, whose required fields are
`messageId` and `status` (and `createdAt`). `messageId` is the platform's
message record ID, the `emailMessageId` of `getTenantEmailMessage`, on every
result including `suppressed` and `deduplicated` (the original record's ID).
There is no separate `id`. The RFC 5322 Message-ID header value is the
optional `smtpMessageId`, on the send result and on `TenantEmailMessage` (db
`smtp_message_id`), present once delivery was attempted.

`TenantEmailSendResult.status` is `sent`, `suppressed`, `failed`, `unknown` or
`deduplicated`; `originalStatus` (present only with `deduplicated`) is `sent`,
`suppressed`, `unknown` or `sending`. There is no `queued` (delivery is
synchronous, so nothing would emit it). `TenantEmailMessage.status` is
`sending`, `sent`, `suppressed`, `failed` or `unknown`. `sending` is the state
while the server renders and delivers. `unknown` is the outcome when the relay
took the message and went silent: the server does not know whether it was
delivered, so the message is never re-sent automatically, it holds its key
and counts toward the recipient limits. A `sending` record older than 5
minutes reads as `unknown`. The worker reads the message to see it.

Stuck `sending`: a repeat within 24 hours of a record still `sending` replays
as 200 `deduplicated` with `originalStatus` `sending` while the record is under
5 minutes old, and `unknown` after that. The message is never sent again
automatically.

`failureReason` is the set of `OrganizationSmtpTestResult.outcome` values a
failed delivery can produce, plus `relay_required` and `dropped`. A validation
test keeps the literals equal. A reason names the stage that refused and
carries no text from the remote server.

### What the record holds

No recipient address, no variable value, no subject, no body and no
idempotency key. The server keeps only a keyed hash of the recipient to count
the per-recipient limits. It is not an event: it is not served by the
events API. Template writes and deletes are audited as organization events that
name the actor and the slug, never the content. Records are removed after 30
days.

### Deviation from the mail-relay test: `serverReply` is stored

`testOrganizationSmtpConfiguration` returns the relay's sanitized reply once
and never stores it. A tenant message **stores** the sanitized reply
(`serverReply`, at most 200 printable ASCII characters, present only when
`status` is `sent`), because it carries the relay's queue identifier, which is
the only handle an organization has to find a message in its relay's logs. It
is readable only by the organization's administrators and its worker, in the
organization's own record.

Sanitization: anything matching `local@domain` (an email address) is replaced
by `[redacted]`, control and non-ASCII characters are dropped, and the result
is truncated to the 200-character cap. It never holds message content. Both
`serverReply` fields (the message and the send result) carry the pattern
`^[\x20-\x7E]*$`, so only printable ASCII 0x20-0x7E validates.

## Permission sheet

`build/permissions.csv` gains two rows. Both IDs are pinned by
`TestTenantEmailPermissionRows` in `validation/tenant_email_contract_test.go`.

| Row | ID | Roles |
| --- | --- | --- |
| Keychain `Tenant Transactional Email` (Security Management / Keychains) | `30dbf0d9-4b55-45ed-b722-5ca23756d0c0` | all |
| Key `Send Tenant Transactional Email` (Identity & Access Management / Organization), generated constant `IdentityAccessManagementSendTenantTransactionalEmail` | `0dedcdf5-dda3-4139-827f-3592eee72cb7` | Org Admin, Provider Admin |

The keychain holds only that key. The sheet is refreshed from the canonical
Google Sheet, so the same two rows must land there.

## Consumers

meshery-cloud implements the routes, the renderer and the sanitizer, and
vendors these files until its pinned `meshery/schemas` moves past the release
that carries them. `Token.organizationId` is additive and optional; Meshery
Server and the Meshery UI consume `Token` and are unaffected. No Kanvas,
Sistent or MeshKit change. The stored `variables` column of a template is a
JSON array of `TenantEmailTemplateVariable`. It is the named type
`TenantEmailTemplateVariables`, whose `Scan` and `Value` are hand-written in
`models/v1beta3/tenant_email_template/tenant_email_template_helper.go`
(`Value` serializes a nil list as `[]`; `Scan` zeroes the receiver on SQL
NULL), so a consumer needs no local model.
