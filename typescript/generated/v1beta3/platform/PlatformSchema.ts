/**
 * This file was automatically generated from OpenAPI schema.
 * Do not manually modify this file.
 */

const PlatformSchema: Record<string, unknown> = {
  "openapi": "3.0.0",
  "info": {
    "title": "Platform",
    "description": "OpenAPI schema for the shared platform value: the one list of platform\nnames. The destination connection kind, the entitlement platforms and the\nmention alias platform are this value itself; the other platform lists (ContentItemPlatform,\nSchedulePlatform, SocialSite and the `platform` fields of the event, the\nevent feed and the public activity feed) are checked against it. The\ncomponent has no endpoints of its own; see docs/platform-contract.md.\n",
    "version": "v1beta3",
    "contact": {
      "name": "Meshery Maintainers",
      "email": "maintainers@meshery.io",
      "url": "https://meshery.io"
    },
    "license": {
      "name": "Apache 2.0",
      "url": "https://www.apache.org/licenses/LICENSE-2.0.html"
    }
  },
  "paths": {},
  "components": {
    "securitySchemes": {
      "jwt": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT"
      }
    },
    "schemas": {
      "Platform": {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "Platform Schema",
        "description": "The canonical name of a platform that content is published to, read\nfrom or scheduled on, lower case, spelled one way. The\ndestination connection kind, the entitlement platforms and the mention alias\nplatform are this value itself. Every\nother platform list names a subset of these values plus only the extras\nits own description names: `twitter` on a content item is read as `x`,\n`hacker-news` on an event is `hn`, a schedule's `all`\nmeans every platform, and a social link's `company` and `personal` are\nwebsites, not platforms. validation/platform_contract_test.go fails when\nany of those lists gains a value that is neither a Platform value nor a\nlisted extra, so a new platform is added here first. `x-enumTitles` holds\nthe name each platform is written with for a reader.\n",
        "type": "string",
        "enum": [
          "linkedin",
          "x",
          "reddit",
          "hn",
          "slack",
          "bluesky",
          "github",
          "blog",
          "youtube",
          "tiktok",
          "instagram",
          "facebook",
          "whatsapp",
          "layer5",
          "meshery"
        ],
        "x-ts-const": "Platforms",
        "x-enumTitles": {
          "linkedin": "LinkedIn",
          "x": "X",
          "reddit": "Reddit",
          "hn": "Hacker News",
          "slack": "Slack",
          "bluesky": "Bluesky",
          "github": "GitHub",
          "blog": "Blog",
          "youtube": "YouTube",
          "tiktok": "TikTok",
          "instagram": "Instagram",
          "facebook": "Facebook",
          "whatsapp": "WhatsApp",
          "layer5": "Layer5",
          "meshery": "Meshery"
        },
        "x-enum-varnames": [
          "PlatformLinkedin",
          "PlatformX",
          "PlatformReddit",
          "PlatformHn",
          "PlatformSlack",
          "PlatformBluesky",
          "PlatformGithub",
          "PlatformBlog",
          "PlatformYoutube",
          "PlatformTiktok",
          "PlatformInstagram",
          "PlatformFacebook",
          "PlatformWhatsapp",
          "PlatformLayer5",
          "PlatformMeshery"
        ]
      }
    }
  }
};

export default PlatformSchema;
