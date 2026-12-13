# Sovereign LCE Mining Controller Contract

Status: source contract and adapter binding; live Runtime, Veritas and Receipt qualification pending.

## Authentication

The controller obtains the canonical LCE, workplane, Continuum, Veritas and Receipt Authority addresses only through the authenticated LeeWay deployment authority. Direct workstation hashing and caller-selected replacement hosts are prohibited.

Required bindings:

- `LEEWAY_DEPLOYMENT_AUTHORITY_URL`
- `LEEWAY_DEPLOYMENT_AUTHORITY_TOKEN`
- `LEEWAY_LCE_RUNTIME_URL`
- `LEEWAY_WORKPLANE_CONTROL_TOKEN`
- `LEEWAY_CONTINUUM_API`
- `LEEWAY_MCP_AUTH_ISSUER`
- `LEEWAY_AGENT_VT_OIDC_CLIENT_ID`

## Request

`POST <authenticated-LCE-runtime>/v1/lce/sha256d-batch`

Headers:

- `Authorization: Bearer <authenticated workplane token>`
- `X-Leeway-Mining-Scope: LEEWAY_MINING`
- `X-Leeway-Fencing-Epoch: <integer>`
- `Content-Type: application/json`

Body:

```json
{
  "schema": "leeway.mining.lce-sha256d-batch.v1",
  "mandateId": "<mandate-id>",
  "tenantId": "<tenant-id>",
  "jobId": "<job-id>",
  "workId": "<work-id>",
  "fencingEpoch": 1,
  "headerHex": "<80-byte block-header hex>",
  "bitsHex": "<optional compact-bits>",
  "targetLeadingZeroHexChars": null,
  "nonceStart": 0,
  "nonceEnd": 7999,
  "workerIds": ["LCE-001", "LCE-002", "LCE-003", "LCE-004", "LCE-005"],
  "physicalGpuAllowed": false,
  "scope": "LEEWAY_MINING",
  "accountingUnit": "ELIGIBLE_SCHEDULED_WORK_SLICE",
  "veritasRequired": true,
  "receiptRequired": true,
  "continuumCheckpointRequired": true
}
```

The request binds one exact, nonduplicated nonce interval to an active Mining mandate and fencing epoch. Duplicate worker IDs, stale epochs and physical-GPU admission are rejected.

## Response

```json
{
  "schema": "leeway.mining.lce-sha256d-batch-result.v1",
  "status": "COMPLETED",
  "mandateId": "<exact mandate>",
  "jobId": "<exact job>",
  "workId": "<exact work>",
  "fencingEpoch": 1,
  "uniqueEvaluations": 8000,
  "intervalStartUtc": "<UTC>",
  "intervalEndUtc": "<UTC>",
  "workerResults": [
    {
      "workerId": "LCE-001",
      "uniqueEvaluations": 1600,
      "nonceStart": 0,
      "nonceEnd": 1599,
      "elapsedMs": 10,
      "measuredHashrateHs": 160000,
      "validShares": []
    }
  ],
  "veritas": {
    "status": "PASS",
    "decisionId": "<canonical decision>"
  },
  "receipt": {
    "status": "ADMITTED",
    "receiptId": "<canonical receipt>",
    "sha256": "<64 hex>"
  },
  "continuum": {
    "status": "CHECKPOINTED",
    "recordId": "<canonical record>",
    "sha256": "<64 hex>"
  }
}
```

The combined common-interval hash rate is measured from `uniqueEvaluations / (intervalEndUtc - intervalStartUtc)`. Worker PH/s values are reported only from actual worker readbacks. This source contract makes no throughput or qualification claim.

## Failure state

Missing authentication, stale fencing, duplicate work, incomplete Veritas, missing Receipt Authority readback or missing Continuum checkpoint blocks batch admission and suspends the Mining mandate. There is no local SHA-256d fallback.
