# LeeWay Mining Hybrid Acceleration Contract

Status: Creator-directed source amendment; pending canonical merge and runtime qualification.

## Scope

The LeeWay Mining Company is the sole LeeWay department that may request the optional physical accelerator. Ordinary LeeWay workloads remain LeeWay GPU-only.

## 80/20 scheduling unit

The workload accounting unit is one `ELIGIBLE_SCHEDULED_WORK_SLICE`: one admitted, nonduplicated Mining computation unit scheduled for one execution window.

For `N` eligible scheduled slices:

- LeeWay execution receives `ceil(N * 0.8)`.
- Optional physical GPU execution receives at most `floor(N * 0.20)`.
- When the physical GPU is unavailable or rejected, all eligible slices return to LeeWay execution, subject to measured capacity.

This is scheduling-accounting policy, not a measured throughput or hash-rate claim.

## Admission

Every physical-GPU admission requires:

- `LEEWAY_MINING_COMPANY` scope.
- An authenticated Mining tenant and workload.
- Valid resource-specific authorization.
- `MINING_ISOLATED` security classification.
- Original Runtime admission.
- Online authenticated device identity.
- Acceptable health.
- Demonstrated Mining isolation.
- A non-revoked permission.

Forged, stale, revoked or cross-department authorization is denied before dispatch.

## Unfinished work

On device loss or revocation, active work is fenced, unfinished slices are reconciled, and duplicate execution is prevented. Eligible work is reassigned through the LeeWay execution path.

## Qualification state

This source amendment does not authorize real mining, physical-GPU dispatch, financial movement or Independent Veritas approval. Production qualification remains pending against the original Runtime and owner-approved contracts.
