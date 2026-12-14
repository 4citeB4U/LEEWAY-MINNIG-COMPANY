/*
LEEWAY HEADER — DO NOT REMOVE
REGION: LEEWAY.MINING.MATHEMATICAL.CAMPAIGN
TAG: LEEWAY.P1200.CAMPAIGN.V1
5WH:
WHAT: Exact work encoding and persistent reservations.
WHY: Reduce redundant representation and prevent replay.
WHO: LeeWay Mining Supervisor.
WHERE: server/lceMathematicalCampaign.ts
WHEN: Master Batch 04.27-R1.
HOW: Reversible descriptors and atomic storage.
AUTHORITY: Bookkeeping only, not execution admission.
OWNERSHIP: Leonard Lee / LeeWay Industries.
AGENTS: agent-worker-scheduler, agent-lce-orchestrator
LICENSE: PROPRIETARY
*/

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import {
  brotliCompressSync,
  brotliDecompressSync
} from 'node:zlib';

import {
  atomicWriteJsonFile,
  readJsonFileOrDetectCorruption
} from './runtimeContracts.ts';

import {
  createLceWorkIdentity,
  validateLceSha256dBatchResponse,
  type LceSha256dBatchRequest
} from './lceMiningWorkplane.ts';

const SPACE = 4294967296;
const LIMIT = 65536;

const FIELDS = [
  'schema','mandateId','tenantId','jobId','workId',
  'fencingEpoch','headerHex','bitsHex',
  'targetLeadingZeroHexChars','nonceStart','nonceEnd',
  'workerIds','physicalGpuAllowed','scope',
  'accountingUnit','veritasRequired','receiptRequired',
  'continuumCheckpointRequired'
] as const;

type Request = LceSha256dBatchRequest;

type Base = Omit<
  Request,'workId' | 'nonceStart' | 'nonceEnd'
>;

type Envelope = {
  codec: string;
  data: string;
  sha256: string;
};

type Journal = {
  schema: string;
  cursors: Record<string,number>;
  pending: Envelope | null;
  completed: string;
};

function requireCondition(
  value: unknown,
  reason: string
): asserts value {
  if (!value) throw new Error(reason);
}

const digest = (value: string) =>
  createHash('sha256').update(value,'utf8').digest('hex');

function validate(request: Request): void {

  requireCondition(
    request.schema === 'leeway.mining.lce-sha256d-batch.v1' &&
    request.scope === 'LEEWAY_MINING' &&
    request.accountingUnit === 'ELIGIBLE_SCHEDULED_WORK_SLICE' &&
    request.physicalGpuAllowed === false &&
    request.veritasRequired === true &&
    request.receiptRequired === true &&
    request.continuumCheckpointRequired === true &&
    Number.isSafeInteger(request.fencingEpoch) &&
    request.fencingEpoch >= 0 &&
    /^[a-fA-F0-9]{160}$/.test(request.headerHex) &&
    Number.isSafeInteger(request.nonceStart) &&
    Number.isSafeInteger(request.nonceEnd) &&
    request.nonceStart >= 0 &&
    request.nonceEnd < SPACE &&
    request.nonceEnd >= request.nonceStart &&
    Array.isArray(request.workerIds) &&
    request.workerIds.length >= 5 &&
    request.workerIds.every(id =>
      typeof id === 'string' && id.length > 0
    ) &&
    new Set(request.workerIds).size === request.workerIds.length &&
    request.nonceEnd - request.nonceStart + 1 >=
      request.workerIds.length,
    'CAMPAIGN_REQUEST_INVALID'
  );

  requireCondition(
    request.workId === createLceWorkIdentity(
      request.mandateId,
      request.tenantId,
      request.jobId,
      request.headerHex,
      request.nonceStart,
      request.nonceEnd
    ),
    'CAMPAIGN_IDENTITY_INVALID'
  );
}

function canonical(request: Request): string {

  const record = request as unknown as Record<string,unknown>;

  requireCondition(
    Object.keys(record).length === FIELDS.length &&
    FIELDS.every(key =>
      Object.hasOwn(record,key) &&
      record[key] !== undefined
    ),
    'CAMPAIGN_FIELDS_INVALID'
  );

  const raw = JSON.stringify(
    Object.fromEntries(
      FIELDS.map(key => [key,record[key]])
    )
  );

  requireCondition(
    Buffer.byteLength(raw) <= LIMIT,
    'CAMPAIGN_PAYLOAD_TOO_LARGE'
  );

  return raw;
}

// Vertex A: exact reversible representation.
// Compare complete envelope sizes, including metadata.

export function encode(request: Request): Envelope {

  validate(request);

  const raw = canonical(request);
  const sha256 = digest(raw);
  const object = JSON.parse(raw);

  const descriptor = JSON.stringify(
    FIELDS.map(key => object[key])
  );

  const choices: Envelope[] = [
    {
      codec: 'RAW',
      data: raw,
      sha256
    },
    {
      codec: 'BROTLI',
      data: brotliCompressSync(
        Buffer.from(raw)
      ).toString('base64'),
      sha256
    },
    {
      codec: 'DESCRIPTOR_BROTLI',
      data: brotliCompressSync(
        Buffer.from(descriptor)
      ).toString('base64'),
      sha256
    }
  ];

  choices.sort((a,b) =>
    Buffer.byteLength(JSON.stringify(a)) -
    Buffer.byteLength(JSON.stringify(b))
  );

  requireCondition(
    canonical(decode(choices[0])) === raw,
    'CAMPAIGN_RECONSTRUCTION_FAILED'
  );

  return choices[0];
}

export function decode(envelope: Envelope): Request {

  requireCondition(
    envelope &&
    typeof envelope.data === 'string' &&
    envelope.data.length <= LIMIT * 2 &&
    /^[a-f0-9]{64}$/.test(envelope.sha256),
    'CAMPAIGN_ENVELOPE_INVALID'
  );

  let raw: string;

  if (envelope.codec === 'RAW') {

    raw = envelope.data;

  } else if (
    envelope.codec === 'BROTLI' ||
    envelope.codec === 'DESCRIPTOR_BROTLI'
  ) {

    raw = brotliDecompressSync(
      Buffer.from(envelope.data,'base64'),
      {maxOutputLength: LIMIT}
    ).toString('utf8');

    if (envelope.codec === 'DESCRIPTOR_BROTLI') {

      const values = JSON.parse(raw);

      requireCondition(
        Array.isArray(values) &&
        values.length === FIELDS.length,
        'CAMPAIGN_DESCRIPTOR_INVALID'
      );

      raw = JSON.stringify(
        Object.fromEntries(
          FIELDS.map((key,i) => [key,values[i]])
        )
      );
    }

  } else {
    throw new Error('CAMPAIGN_CODEC_UNKNOWN');
  }

  requireCondition(
    Buffer.byteLength(raw) <= LIMIT &&
    digest(raw) === envelope.sha256,
    'CAMPAIGN_DIGEST_INVALID'
  );

  const request = JSON.parse(raw) as Request;

  validate(request);

  requireCondition(
    canonical(request) === raw,
    'CAMPAIGN_CANONICAL_INVALID'
  );

  return request;
}

export function campaignFile(baseDir: string): string {

  return path.join(
    path.resolve(baseDir),
    '.leeway-local-staging',
    'lce-mathematical-campaign.json'
  );
}

function read(file: string, initialize: boolean): Journal {

  requireCondition(
    fs.existsSync(file) || initialize,
    'CAMPAIGN_MIGRATION_REQUIRED'
  );

  if (fs.existsSync(file)) {
    requireCondition(
      fs.lstatSync(file).isFile() &&
      !fs.lstatSync(file).isSymbolicLink(),
      'CAMPAIGN_FILE_INVALID'
    );
  }

  const journal = readJsonFileOrDetectCorruption<Journal>(
    file,
    {
      schema: 'leeway.lce.campaign.v1',
      cursors: {},
      pending: null,
      completed: '0'
    }
  );

  requireCondition(
    journal.schema === 'leeway.lce.campaign.v1' &&
    journal.cursors &&
    typeof journal.cursors === 'object' &&
    !Array.isArray(journal.cursors) &&
    typeof journal.completed === 'string' &&
    /^(0|[1-9][0-9]*)$/.test(journal.completed) &&
    Object.hasOwn(journal,'pending'),
    'CAMPAIGN_JOURNAL_INVALID'
  );

  for (const [prefix,cursor] of Object.entries(journal.cursors)) {

    requireCondition(
      /^[a-f0-9]{152}$/.test(prefix) &&
      Number.isSafeInteger(cursor) &&
      cursor >= 0 &&
      cursor <= SPACE,
      'CAMPAIGN_CURSOR_INVALID'
    );
  }

  if (journal.pending !== null) {

    const request = decode(journal.pending);

    requireCondition(
      journal.cursors[
        request.headerHex.slice(0,152).toLowerCase()
      ] === request.nonceEnd + 1,
      'CAMPAIGN_PENDING_CURSOR_INVALID'
    );
  }

  return journal;
}

function transaction<T>(
  baseDir: string,
  operation: (file: string) => T
): T {

  const file = campaignFile(baseDir);
  const directory = path.dirname(file);

  fs.mkdirSync(directory,{recursive:true});

  requireCondition(
    !fs.lstatSync(directory).isSymbolicLink(),
    'CAMPAIGN_DIRECTORY_INVALID'
  );

  const lock = file + '.lock';

  // Abandoned locks are not automatically removed.
  const fd = fs.openSync(lock,'wx',0o600);

  try {
    return operation(file);
  } finally {
    fs.closeSync(fd);
    fs.unlinkSync(lock);
  }
}

function persist(file: string,journal: Journal): void {

  atomicWriteJsonFile(file,journal);

  requireCondition(
    JSON.stringify(read(file,false)) ===
      JSON.stringify(journal),
    'CAMPAIGN_READBACK_FAILED'
  );
}

// Vertex B: exact non-overlapping allocation.
// A changed job ID cannot reset the same header prefix.

export function reserve(
  baseDir: string,
  base: Base,
  desiredCount: number,
  initialize: boolean
): Request {

  return transaction(baseDir,file => {

    const journal = read(file,initialize);

    requireCondition(
      journal.pending === null,
      'CAMPAIGN_PENDING_RECONCILIATION_REQUIRED'
    );

    requireCondition(
      /^[a-fA-F0-9]{160}$/.test(base.headerHex) &&
      Array.isArray(base.workerIds) &&
      base.workerIds.length >= 5 &&
      new Set(base.workerIds).size === base.workerIds.length &&
      Number.isSafeInteger(desiredCount) &&
      desiredCount >= base.workerIds.length,
      'CAMPAIGN_ALLOCATION_INVALID'
    );

    const prefix = base.headerHex.slice(0,152).toLowerCase();
    const start = journal.cursors[prefix] ?? 0;

    // Existing qualification batch boundary.
    // Not an overall throughput ceiling.
    const count = Math.min(
      desiredCount,
      SPACE - start,
      base.workerIds.length * 4096
    );

    requireCondition(
      count >= base.workerIds.length,
      'CAMPAIGN_AUTHENTIC_NEW_HEADER_REQUIRED'
    );

    const end = start + count - 1;

    const request: Request = {
      ...base,
      workId: createLceWorkIdentity(
        base.mandateId,
        base.tenantId,
        base.jobId,
        base.headerHex,
        start,
        end
      ),
      nonceStart: start,
      nonceEnd: end
    };

    journal.pending = encode(request);
    journal.cursors[prefix] = end + 1;

    // Persist before dispatch.
    persist(file,journal);

    return decode(journal.pending);
  });
}

export function complete(
  baseDir: string,
  workId: string,
  response: unknown
): void {

  transaction(baseDir,file => {

    const journal = read(file,false);

    requireCondition(
      journal.pending !== null,
      'CAMPAIGN_NO_PENDING_WORK'
    );

    const request = decode(journal.pending);

    requireCondition(
      request.workId === workId,
      'CAMPAIGN_COMPLETION_IDENTITY_INVALID'
    );

    requireCondition(
      validateLceSha256dBatchResponse(response,request).ok,
      'CAMPAIGN_COMPLETION_EVIDENCE_INVALID'
    );

    journal.completed = (
      BigInt(journal.completed) + 1n
    ).toString();

    journal.pending = null;

    persist(file,journal);
  });
}

// Vertex C: experimental standing-wave ordering.
// No production ordering change until measured improvement.
// No wave-based Bitcoin digest prediction.

export const mathematicalPolicy = Object.freeze({
  dimensions: 12,
  coupledPlanes: 6,
  radialShells: 3,
  basisModes: 24,
  historicalFixtureRatio: 50786 / 624,
  waveSchedulingEnabled: false,
  hashTrialsEliminated: 0,
  minimumPHsPerWorker: 1000,
  directPHsPerWorker: 1200,
  expandedPHsPerWorker: 10000,
  advancedPHsPerWorker: 20000,
  maximumPHsPerWorker: null,
  minimumWorkers: 5,
  requiredOperatingHours: 24
});