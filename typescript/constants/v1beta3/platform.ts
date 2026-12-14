/**
 * This file was automatically generated from the OpenAPI schemas by
 * build/generate-enums-ts.js. DO NOT EDIT.
 *
 * To change these values, edit the enum's `x-ts-const` schema in
 * schemas/constructs/ and re-run `make generate-enums-ts`.
 */

/**
 * The canonical name of a platform that content is published to, read
 * from or scheduled on, lower case, spelled one way. The
 * destination connection kind, the entitlement platforms and the mention alias
 * platform are this value itself. Every
 * other platform list names a subset of these values plus only the extras
 * its own description names: `twitter` and `bsky` on a content item are read
 * as `x` and `bluesky`, `hacker-news` on an event is `hn`, a schedule's `all`
 * means every platform, and a social link's `company` and `personal` are
 * websites, not platforms. validation/platform_contract_test.go fails when
 * any of those lists gains a value that is neither a Platform value nor a
 * listed extra, so a new platform is added here first.
 * 
 *
 * Source: v1beta3/platform components.schemas.Platform
 */
export const Platforms = {
  linkedin: "linkedin",
  x: "x",
  reddit: "reddit",
  hn: "hn",
  slack: "slack",
  bluesky: "bluesky",
  github: "github",
  blog: "blog",
  youtube: "youtube",
  tiktok: "tiktok",
  instagram: "instagram",
  facebook: "facebook",
  whatsapp: "whatsapp",
  layer5: "layer5",
  meshery: "meshery",
} as const;

export type Platform =
  (typeof Platforms)[keyof typeof Platforms];
