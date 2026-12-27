/**
 * This file was automatically generated from the OpenAPI schemas by
 * build/generate-enums-ts.js. DO NOT EDIT.
 *
 * To change these values, edit the enum's `x-ts-const` schema in
 * schemas/constructs/ and re-run `make generate-enums-ts`.
 */

/**
 * Kind of credential a connection holds. `api_key` is a key the provider issued, whether it draws on a subscription or is paid by use. `oauth` is a sign-in to the provider account; it is reserved, and no operation creates such a connection yet.
 *
 * Source: v1beta3/model_provider components.schemas.ModelProviderAuthMethod
 */
export const ModelProviderAuthMethods = {
  apiKey: "api_key",
  oauth: "oauth",
} as const;

export type ModelProviderAuthMethod =
  (typeof ModelProviderAuthMethods)[keyof typeof ModelProviderAuthMethods];

/**
 * `registered` means never verified since the credential or base URL was last set. `connected` means the last verification succeeded, and `disconnected` that it did not. It describes that one verification; it does not stop generate calls.
 *
 * Source: v1beta3/model_provider components.schemas.ModelProviderConnectionStatus
 */
export const ModelProviderConnectionStatuses = {
  registered: "registered",
  connected: "connected",
  disconnected: "disconnected",
} as const;

export type ModelProviderConnectionStatus =
  (typeof ModelProviderConnectionStatuses)[keyof typeof ModelProviderConnectionStatuses];

/**
 * What is known about the credential's lifetime. `unknown` means the connection has not been verified yet or the provider gave no way to tell, and must never be shown or treated as valid.
 *
 * Source: v1beta3/model_provider components.schemas.ModelProviderCredentialState
 */
export const ModelProviderCredentialStates = {
  valid: "valid",
  expiring: "expiring",
  expired: "expired",
  revoked: "revoked",
  unknown: "unknown",
} as const;

export type ModelProviderCredentialState =
  (typeof ModelProviderCredentialStates)[keyof typeof ModelProviderCredentialStates];

/**
 * Why a call to the provider failed. Only `rate_limited`, `provider_unavailable`, `timeout` and `network_error` are worth retrying unchanged. `rate_limited` is short-window throttling; `quota_exceeded` is no capacity left until someone acts or the quota period ends, and never comes with a `Retry-After`.
 *
 * Source: v1beta3/model_provider components.schemas.ModelProviderFailure
 */
export const ModelProviderFailures = {
  authInvalid: "auth_invalid",
  credentialExpired: "credential_expired",
  credentialRevoked: "credential_revoked",
  permissionDenied: "permission_denied",
  rateLimited: "rate_limited",
  quotaExceeded: "quota_exceeded",
  modelNotFound: "model_not_found",
  invalidRequest: "invalid_request",
  contentFiltered: "content_filtered",
  contextLengthExceeded: "context_length_exceeded",
  providerUnavailable: "provider_unavailable",
  timeout: "timeout",
  networkError: "network_error",
  unknown: "unknown",
} as const;

export type ModelProviderFailure =
  (typeof ModelProviderFailures)[keyof typeof ModelProviderFailures];

/**
 * Which model provider a connection calls. `xai` is the one kind for xAI, Grok and Cursor used through the same account; there is no `grok` or `cursor` kind. `openai-compatible` is any public https endpoint that speaks the OpenAI API, and is the only kind with a `baseUrl`. `x-enumTitles` holds the name to show a person, and `x-auth-methods` the credentials each kind supports.
 *
 * Source: v1beta3/model_provider components.schemas.ModelProviderKind
 */
export const ModelProviderKinds = {
  openai: "openai",
  anthropic: "anthropic",
  gemini: "gemini",
  xai: "xai",
  meta: "meta",
  openaiCompatible: "openai-compatible",
} as const;

export type ModelProviderKind =
  (typeof ModelProviderKinds)[keyof typeof ModelProviderKinds];

/** Name to show a person for each ModelProviderKind. Source: v1beta3/model_provider components.schemas.ModelProviderKind x-enumTitles */
export const ModelProviderKindTitles: Readonly<Record<ModelProviderKind, string>> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
  xai: "xAI (Grok, Cursor)",
  meta: "Meta",
  "openai-compatible": "OpenAI-compatible endpoint",
};

/**
 * How much capacity is left. `exhausted` means any reported limit has nothing left, even when another has capacity. Otherwise `low` means less than 10% of the request limit or of the token limit remains. `unknown` means the connection has not been verified yet or the provider does not report it, and must never be shown or treated as healthy.
 *
 * Source: v1beta3/model_provider components.schemas.ModelProviderQuotaState
 */
export const ModelProviderQuotaStates = {
  ok: "ok",
  low: "low",
  exhausted: "exhausted",
  unknown: "unknown",
} as const;

export type ModelProviderQuotaState =
  (typeof ModelProviderQuotaStates)[keyof typeof ModelProviderQuotaStates];

/**
 * What the warning is about. `quota_nearing_limit` is raised when the quota `state` is `low` or `exhausted`, and `credential_expiring` when the credential state is `expiring`. Later versions may add codes, so a client ignores one it does not know.
 *
 * Source: v1beta3/model_provider components.schemas.ModelProviderWarningCode
 */
export const ModelProviderWarningCodes = {
  quotaNearingLimit: "quota_nearing_limit",
  credentialExpiring: "credential_expiring",
} as const;

export type ModelProviderWarningCode =
  (typeof ModelProviderWarningCodes)[keyof typeof ModelProviderWarningCodes];
