# Organization SMTP test operation

`testOrganizationSmtpConfiguration` (`POST /api/orgs/{orgId}/environments/mail-relay/connection/test`, `schemas/constructs/v1beta1/organization_smtp/api.yml`) tests an organization's own mail server. This page is the contract; the delivery behaviour ships in the matching Layer5 Cloud release.

## Two modes

Chosen by whether `OrganizationSmtpTestRequest.to` is supplied. An empty body means omitted.

| Mode | Request | What happens | `sentTo` / `messageId` |
| --- | --- | --- | --- |
| Send | `to` supplied | A real, labelled test message is delivered to that one address. | Both present, whatever the outcome |
| Probe | `to` omitted | Connect, negotiate encryption, authenticate, hang up. Nothing is sent. | Both absent |

`outcome: delivered` means every stage that ran succeeded: in send mode the server accepted the message for the recipient, in probe mode the connection, encryption and authentication succeeded. The API never guesses a recipient.

## What is recorded

Only the transport verdict: `connected` or `disconnected`, with `lastSuccessAt` or `lastFailureReason`. A success in either mode records `connected`. Any other outcome records `disconnected`, except `relay_rejected_recipient`, which is reported but leaves the stored verdict unchanged (it is evidence about the address, not the relay).

A test never switches the relay on or off. The administrator's enable switch (`setOrganizationSmtpEnablement`) is separate, and an `ignored` configuration stays `ignored`.

## What is returned and never stored

- Failures carry no text from the remote server.
- `serverReply` is present only when `sentTo` is present and the outcome is `delivered`. It is the final reply to end of DATA: printable ASCII (0x20-0x7E), control characters removed, a multi-line reply joined with single spaces, truncated to 200 characters. It is returned once, never stored, and never re-served by a read. Clients must render it as plain text.
- `messageId` is the minted Message-ID without angle brackets; the part after `@` is the domain of the configured from address, never a Layer5 host name.

## Limits and access

- Rate limit: a test that sends a message is limited per organization, per caller and globally, and answers `429` with `Retry-After`. The probe is not rate limited.
- Recipient policy: a real test message goes to a single address. While the configuration's from domain is not yet verified (`fromDomainVerifiedAt` unset) the recipient must be the calling administrator's own account address; any other recipient is refused with `400` and nothing is sent, so an account cannot use an unverified from domain to spoof mail to anyone. Once the from domain is verified any single address is allowed.
- Access: organization admin or owner only, the same permission as a write, because there is no read-only form of dialling an arbitrary host.
- The operation declares `400`, `401`, `403`, `404`, `429` and `500`.

The structure (optional receipt fields, their length bounds and the declared responses) is pinned by `validation/organization_smtp_test_operation_test.go`.
