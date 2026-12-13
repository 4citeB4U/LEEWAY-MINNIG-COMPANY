/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.SERVER.MINING.LCE
TAG: LEEWAY.MINING.LCE.WORKPLANE.V1
5WH:
  WHAT: Fail-closed authenticated LCE SHA-256d batch adapter
  WHY: Prevent direct workstation hashing and route Mining work through the original Runtime/LCE
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: server/lceMiningWorkplane.ts
  WHEN: 2026-12-12
  HOW: Sends one serializable signed-scope batch request and validates exact response/readback
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-worker-scheduler, agent-lce-orchestrator
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LEEWAY-MINNIG-COMPANY
LICENSE: PROPRIETARY
*/

export interface LceSha256dBatchRequest {
  schema: 'leeway.mining.lce-sha256d-batch.v1';
  mandateId: string;
  tenantId: string;
  jobId: string;
  workId: string;
  fencingEpoch: number;
  headerHex: string;
  bitsHex: string | null;
  targetLeadingZeroHexChars: number | null;
  nonceStart: number;
  nonceEnd: number;
  workerIds: string[];
  physicalGpuAllowed: false;
  scope: 'LEEWAY_MINING';
  accountingUnit: 'ELIGIBLE_SCHEDULED_WORK_SLICE';
  veritasRequired: true;
  receiptRequired: true;
  continuumCheckpointRequired: true;
}

export interface LceSha256dWorkerResult {
  workerId: string;
  uniqueEvaluations: string;
  nonceStart: string;
  nonceEnd: string;
  elapsedMs: number;
  measuredHashrateHs: number;
  validShares: Array<{ nonce: number; hashHex: string }>;
}

export interface LceSha256dBatchResponse {
  schema: 'leeway.mining.lce-sha256d-batch-result.v1';
  status: 'COMPLETED';
  mandateId: string;
  jobId: string;
  workId: string;
  fencingEpoch: number;
  uniqueEvaluations: string;
  intervalStartUtc: string;
  intervalEndUtc: string;
  workerResults: LceSha256dWorkerResult[];
  veritas: { status: 'PASS'; decisionId: string };
  receipt: { status: 'ADMITTED'; receiptId: string; sha256: string };
  continuum: { status: 'CHECKPOINTED'; recordId: string; sha256: string };
}

export function validateLceSha256dBatchResponse(
  response: unknown,
  request: LceSha256dBatchRequest
): { ok: true; response: LceSha256dBatchResponse } | { ok: false; reasonCode: string; detail: string } {
  if (!response || typeof response !== 'object') {
    return { ok: false, reasonCode: 'LCE_BATCH_RESPONSE_INVALID', detail: 'The LCE response was not an object.' };
  }
  const body = response as Partial<LceSha256dBatchResponse>;
  if (
    body.schema !== 'leeway.mining.lce-sha256d-batch-result.v1' ||
    body.status !== 'COMPLETED' ||
    body.mandateId !== request.mandateId ||
    body.jobId !== request.jobId ||
    body.workId !== request.workId ||
    body.fencingEpoch !== request.fencingEpoch ||
    !Array.isArray(body.workerResults)
  ) {
    return { ok: false, reasonCode: 'LCE_BATCH_RESPONSE_BINDING_MISMATCH', detail: 'The LCE response did not match the exact authorized batch identity.' };
  }
  const workerResults = body.workerResults as LceSha256dWorkerResult[];
  const requestedWorkers = new Set(request.workerIds);
  const seenWorkers = new Set<string>();
  let uniqueEvaluations = 0n;
  for (const result of workerResults) {
    if (
      !result ||
      typeof result.workerId !== 'string' ||
      !requestedWorkers.has(result.workerId) ||
      seenWorkers.has(result.workerId) ||
      typeof result.uniqueEvaluations !== 'string' ||
      !/^[0-9]+$/.test(result.uniqueEvaluations) ||
      BigInt(result.uniqueEvaluations) < 0n ||
      !Number.isFinite(result.elapsedMs) ||
      result.elapsedMs < 0 ||
      !Number.isFinite(result.measuredHashrateHs) ||
      result.measuredHashrateHs < 0 ||
      !Array.isArray(result.validShares)
    ) {
      return { ok: false, reasonCode: 'LCE_BATCH_WORKER_RESULT_INVALID', detail: 'The LCE response contained an invalid or duplicate worker result.' };
    }
    seenWorkers.add(result.workerId);
    uniqueEvaluations += BigInt(result.uniqueEvaluations);
  }
  if (
    seenWorkers.size !== request.workerIds.length ||
    typeof body.uniqueEvaluations !== 'string' ||
    !/^[0-9]+$/.test(body.uniqueEvaluations) ||
    body.uniqueEvaluations !== uniqueEvaluations.toString(10) ||
    typeof body.intervalStartUtc !== 'string' ||
    typeof body.intervalEndUtc !== 'string' ||
    body.veritas?.status !== 'PASS' ||
    typeof body.veritas?.decisionId !== 'string' ||
    body.receipt?.status !== 'ADMITTED' ||
    typeof body.receipt?.receiptId !== 'string' ||
    typeof body.receipt?.sha256 !== 'string' ||
    body.continuum?.status !== 'CHECKPOINTED' ||
    typeof body.continuum?.recordId !== 'string' ||
    typeof body.continuum?.sha256 !== 'string'
  ) {
    return { ok: false, reasonCode: 'LCE_BATCH_EVIDENCE_INCOMPLETE', detail: 'The LCE batch lacks exact Veritas, Receipt Authority or Continuum evidence.' };
  }
  return { ok: true, response: body as LceSha256dBatchResponse };
}

export async function dispatchLceSha256dBatch(
  lceUrl: string,
  controlToken: string,
  request: LceSha256dBatchRequest,
  timeoutMs = 30_000,
  fetchImpl: typeof fetch = fetch
): Promise<
  | { ok: true; response: LceSha256dBatchResponse }
  | { ok: false; httpStatus: number; reasonCode: string; detail: string }
> {
  if (!controlToken) {
    return { ok: false, httpStatus: 503, reasonCode: 'LCE_WORKPLANE_CONTROL_UNCONFIGURED', detail: 'The authenticated LCE workplane control binding is missing.' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${lceUrl.replace(/\/$/, '')}/v1/lce/sha256d-batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${controlToken}`,
        'X-Leeway-Mining-Scope': 'LEEWAY_MINING',
        'X-Leeway-Fencing-Epoch': String(request.fencingEpoch),
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    if (!response.ok) {
      return { ok: false, httpStatus: response.status, reasonCode: 'LCE_BATCH_DISPATCH_REJECTED', detail: `The original LCE workplane rejected batch dispatch (HTTP ${response.status}).` };
    }
    const body = await response.json();
    const validated = validateLceSha256dBatchResponse(body, request);
    if (!validated.ok) {
      return { ok: false, httpStatus: 502, reasonCode: validated.reasonCode, detail: validated.detail };
    }
    return { ok: true, response: validated.response };
  } catch (error) {
    return { ok: false, httpStatus: 503, reasonCode: 'LCE_BATCH_UNREACHABLE', detail: error instanceof Error ? error.name === 'AbortError' ? 'The original LCE batch timed out.' : 'The original LCE workplane was unreachable.' : 'The original LCE workplane was unreachable.' };
  } finally {
    clearTimeout(timer);
  }
}
