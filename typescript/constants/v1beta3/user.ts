/**
 * This file was automatically generated from the OpenAPI schemas by
 * build/generate-enums-ts.js. DO NOT EDIT.
 *
 * To change these values, edit the enum's `x-ts-const` schema in
 * schemas/constructs/ and re-run `make generate-enums-ts`.
 */

/**
 * A supported kind of user social link. Each platform value names the canonical profile URL a handle maps to: `github` (https://github.com/<handle>), `x` (https://x.com/<handle>), `linkedin` (https://www.linkedin.com/in/<handle>), `reddit` (https://www.reddit.com/user/<handle>), `bluesky` (https://bsky.app/profile/<handle>, where a handle without a dot gets `.bsky.social` appended), `youtube` (https://www.youtube.com/@<handle>), `instagram` (https://www.instagram.com/<handle>), `facebook` (https://www.facebook.com/<handle>), `tiktok` (https://www.tiktok.com/@<handle>) and `whatsapp` (https://wa.me/<digits>). `company` and `personal` are websites with no handle form. `Social.site` deliberately does not reference this enum, so links stored under other values stay readable.
 * 
 *
 * Source: v1beta3/user components.schemas.SocialSite
 */
export const SocialSites = {
  github: "github",
  x: "x",
  linkedin: "linkedin",
  reddit: "reddit",
  bluesky: "bluesky",
  youtube: "youtube",
  instagram: "instagram",
  facebook: "facebook",
  tiktok: "tiktok",
  whatsapp: "whatsapp",
  company: "company",
  personal: "personal",
} as const;

export type SocialSite =
  (typeof SocialSites)[keyof typeof SocialSites];
