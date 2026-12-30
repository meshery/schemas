# Telemetry contract

`schemas/constructs/v1beta3/telemetry/api.yml` describes Meshery Server's routes under `/api/telemetry/`, which read Grafana and Prometheus instances registered as connections. It was written from the server handlers, so it records what they do today.

## What is stored

Nothing has a table of its own, so there is no `telemetry.yaml` entity. Pinned Grafana boards and saved Prometheus panels live in the connection's metadata. Every write replaces the whole list, and an empty array clears it. The server rejects a pinned board with a blank `uid`. It does not validate panel fields.

## Where it differs from the usual conventions

These names are already served or already come from Grafana, so changing them would break clients:

- The path segments `query_range`, `query_range_batch` and `label_values` are snake_case.
- `statCalculation` has the value `lastNotNull`.
- List responses are plain arrays without pagination.

## Tags

The batch query routes are POSTs that only read, so they have their own tags. This keeps a batch from invalidating the cached reads or the saved lists in generated clients.
