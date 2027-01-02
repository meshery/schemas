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
 * its own description names: `twitter` on a content item is read as `x`,
 * `hacker-news` on an event is `hn`, a schedule's `all`
 * means every platform, and a social link's `company` and `personal` are
 * websites, not platforms. validation/platform_contract_test.go fails when
 * any of those lists gains a value that is neither a Platform value nor a
 * listed extra, so a new platform is added here first. `x-enumTitles` holds
 * the name each platform is written with for a reader.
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

/** Name to show a person for each Platform. Source: v1beta3/platform components.schemas.Platform x-enumTitles */
export const PlatformTitles: Readonly<Record<Platform, string>> = {
  linkedin: "LinkedIn",
  x: "X",
  reddit: "Reddit",
  hn: "Hacker News",
  slack: "Slack",
  bluesky: "Bluesky",
  github: "GitHub",
  blog: "Blog",
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  layer5: "Layer5",
  meshery: "Meshery",
};
