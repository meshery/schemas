# Platform contract

`v1beta3/platform` declares `Platform`, the one list of canonical platform
names (lower case, one spelling each): `linkedin`, `x`, `reddit`, `hn`,
`slack`, `bluesky`, `github`, `blog`, `youtube`, `tiktok`, `instagram`,
`facebook`, `whatsapp`, `layer5` and `meshery`.

## How the platform lists relate to it

Nine lists name platforms.

Three are `Platform` itself and have no component of their own any more: the
former `DestinationKind` (`v1beta3/connection`), `EntitlementPlatform`
(`v1beta3/plan`) and `MentionAliasPlatform` (`v1beta3/mention_alias`). The
connection kind of a publishing destination, `EntitlementSummary.platforms`
and a mention alias's `platform` reference `Platform` directly and accept all
15 names, so a platform joins all three by being added to `Platform`. The
generated Go and TypeScript lose the per-list types and constants
(`DestinationKind*`, `MentionAliasPlatform*`, `EntitlementPlatform`,
`DestinationConnectionKinds`, `MentionAliasPlatforms`); use `Platform` in Go and
the `Platforms` constant (with the `Platform` type) in TypeScript.

Six hold a value that is not a platform name, so a `$ref` would refuse values
clients send today. Each is **checked against** `Platform` by
`validation/platform_contract_test.go`: every value must be a `Platform` value
or one of the extras below.

| List | Extras beyond `Platform` |
| --- | --- |
| `ContentItemPlatform` (`v1beta3/content_item`) | `twitter` (read as `x`) |
| `SchedulePlatform` (`v1beta3/schedule`) | `all` (every platform the action supports) |
| `SocialSite` (`v1beta3/user`) | `company`, `personal` (websites, not platforms) |
| `EventFeedItem.platform` (`v1beta3/event`) | `hacker-news` (legacy spelling of `hn`) |
| `PublicActivityFeedItem.platform` (`v1beta3/schedule`) | `hacker-news` (legacy spelling of `hn`) |
| `ScheduleCompletedEventMetadata.platform` (`v1beta3/event`) | `hacker-news` (legacy spelling of `hn`) |

The keys of `RiskDefaults.platforms` and `RiskDefaultsPayload.platforms`
(`v1beta2/organization`) are also checked to be `Platform` values.

## Titles

`Platform` declares `x-enumTitles`: the name each platform is written with for
a reader, such as LinkedIn for `linkedin`, Hacker News for `hn` and X for `x`.
Go reads it as `Platform.Title()` and TypeScript as the generated
`PlatformTitles` constant. A response that shows a platform to someone without
a client of ours carries the title itself, as
`SharedSnapshotSubject.platformDisplayName` does
([analytics reports contract](analytics-reports-contract.md#names-and-formats-in-a-shared-snapshot)).
No consumer keeps its own table of platform names.
`validation/platform_contract_test.go` fails when a value has no title, the
map names a value that is not a platform, or `Title()` disagrees.

## Adding a platform

Add it to `Platform` first (value, `x-enum-varnames` entry and `x-enumTitles`
entry, with the same title in `models/v1beta3/platform/platform_helper.go`). The three
aliased lists accept it at once; add it to each checked list that should
accept it. A value added to a checked list alone fails the test.
Never add a new spelling of an existing platform; use the canonical one.

## Organization risk defaults

`preferences.riskDefaults` (`RiskDefaults`) holds the organization's `Posture`
preset per platform. A platform absent from `platforms` has no shared choice;
where a platform's choice and a profile's own both exist the client applies
the more careful, and a per-profile per-platform binding overrides both.
Writes go through `updateOrg` or `patchOrgPreferences` as `RiskDefaultsPayload`
(the whole `platforms` map; `updatedAt` and `updatedBy` are refused) and need
organization admin, as for `schedulePause`.
