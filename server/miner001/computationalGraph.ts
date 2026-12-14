/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.MATHEMATICS.GRAPH
TAG: LEEWAY.MINER001.EXECUTABLE.GRAPH
5WH:
  WHAT: Bind Miner-001's twelve occupational responsibilities into an executable synthetic computational graph.
  WHY: Exercise the existing deterministic reference kernel with explicit contracts, edges, faults, and output evidence.
  WHO: LeeWay Mining Company; OpenCode owns the native LCE and production mathematical implementation.
  WHERE: server/miner001/computationalGraph.ts
  WHEN: 2026-12-13
  HOW: Reuse the bounded reference kernel and Node trace output, with isolated target, header, and nonce-range verification.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lce-orchestrator, agent-director-mining, agent-compliance-veritas
AUTHORITY: Synthetic reference execution only; no pool client, Runtime dispatch, production worker, Veritas, or receipt.
LICENSE: PROPRIETARY
*/

import { createHash } from 'node:crypto';
import { executeNode, syntheticDigest } from './executableMind.mjs';
import {
  compareMiner001DigestToTarget,
  sha256dReference,
  toLowerHex,
  validateMiner001BlockHeader,
} from './referenceOracle.ts';

export type Miner001NodeId =
  | 'INPUT_INTERPRETATION'
  | 'WORD_BIT_REPRESENTATION'
  | 'ROTATION_PROCESSING'
  | 'SHIFT_PROCESSING'
  | 'MODULAR_ADDITION'
  | 'BOOLEAN_LOGIC'
  | 'MESSAGE_SCHEDULING'
  | 'COMPRESSION_ROUNDS'
  | 'INTERMEDIATE_STATE_VALIDATION'
  | 'FINAL_DIGEST_VALIDATION'
  | 'ERROR_DIAGNOSTICS'
  | 'PERFORMANCE_MEASUREMENT'
  | 'NONCE_PARTITIONING';

export interface Miner001ExecutableNodeDefinition {
  nodeId: Miner001NodeId;
  inputContract: string;
  outputContract: string;
  validation: string;
  faultStates: readonly string[];
  nextNodes: readonly Miner001NodeId[];
  implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND';
}

export const MINER_001_EXECUTABLE_NODES: readonly Miner001ExecutableNodeDefinition[] =
  Object.freeze([
    {
      nodeId: 'INPUT_INTERPRETATION',
      inputContract: 'Uint8Array block header; exactly 80 bytes.',
      outputContract: 'Validated immutable header bytes.',
      validation: 'Byte type and exact length are required.',
      faultStates: ['INVALID_80_BYTE_BLOCK_HEADER'],
      nextNodes: ['WORD_BIT_REPRESENTATION', 'NONCE_PARTITIONING', 'MESSAGE_SCHEDULING'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'WORD_BIT_REPRESENTATION',
      inputContract: 'One or more integer words in [0, 2^32-1].',
      outputContract: 'Validated unsigned 32-bit words.',
      validation: 'Each word is an integer and remains in the unsigned 32-bit domain.',
      faultStates: ['INVALID_UINT32'],
      nextNodes: ['ROTATION_PROCESSING', 'SHIFT_PROCESSING', 'MODULAR_ADDITION', 'BOOLEAN_LOGIC'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'ROTATION_PROCESSING',
      inputContract: '[uint32, rotationCount], with count in [0, 32].',
      outputContract: 'One uint32 ROTR32 result.',
      validation: 'Uses the existing executable reference kernel and strict word/count checks.',
      faultStates: ['INVALID_UINT32', 'INVALID_BIT_COUNT', 'INVALID_NODE_ARITY'],
      nextNodes: ['BOOLEAN_LOGIC'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'SHIFT_PROCESSING',
      inputContract: '[uint32, shiftCount], with count in [0, 32].',
      outputContract: 'One uint32 logical SHR32 result.',
      validation: 'Uses the existing executable reference kernel and strict word/count checks.',
      faultStates: ['INVALID_UINT32', 'INVALID_BIT_COUNT', 'INVALID_NODE_ARITY'],
      nextNodes: ['BOOLEAN_LOGIC', 'MESSAGE_SCHEDULING'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'MODULAR_ADDITION',
      inputContract: 'Two to five uint32 words.',
      outputContract: 'One uint32 sum modulo 2^32.',
      validation: 'Uses the existing executable reference kernel; invalid words or arity fail closed.',
      faultStates: ['INVALID_UINT32', 'INVALID_ADD_ARITY'],
      nextNodes: ['MESSAGE_SCHEDULING', 'COMPRESSION_ROUNDS'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'BOOLEAN_LOGIC',
      inputContract: 'Operation plus exact arity uint32 operands for XOR32, AND32, NOT32, CH32, or MAJ32.',
      outputContract: 'One uint32 Boolean-function result.',
      validation: 'Operation is allow-listed and the existing node validates all words and arity.',
      faultStates: ['UNKNOWN_NODE_OPERATION', 'INVALID_UINT32', 'INVALID_NODE_ARITY'],
      nextNodes: ['MESSAGE_SCHEDULING', 'COMPRESSION_ROUNDS'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'MESSAGE_SCHEDULING',
      inputContract: 'Uint8Array synthetic message bounded to 256 bytes.',
      outputContract: 'Per-block 64-word SHA-256 message schedules.',
      validation: 'Uses the existing bounded synthetic SHA reference trace.',
      faultStates: ['SYNTHETIC_MESSAGE_BOUND', 'INVALID_NODE_INPUT'],
      nextNodes: ['COMPRESSION_ROUNDS'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'COMPRESSION_ROUNDS',
      inputContract: 'Uint8Array synthetic message bounded to 256 bytes.',
      outputContract: 'Per-block 64-round intermediate SHA-256 states.',
      validation: 'Each round state contains eight uint32 words from the existing reference trace.',
      faultStates: ['SYNTHETIC_MESSAGE_BOUND', 'INVALID_STATE'],
      nextNodes: ['INTERMEDIATE_STATE_VALIDATION'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'INTERMEDIATE_STATE_VALIDATION',
      inputContract: 'Trace schedules and compression rounds from the synthetic reference kernel.',
      outputContract: 'Structural validity only; does not establish round-by-round mathematical correctness.',
      validation: 'Checks block counts, 64 schedule words, 64 rounds, eight uint32 state words per round.',
      faultStates: ['INVALID_TRACE_STRUCTURE'],
      nextNodes: ['FINAL_DIGEST_VALIDATION', 'ERROR_DIAGNOSTICS'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'FINAL_DIGEST_VALIDATION',
      inputContract: 'Exact 80-byte header and optional 64-hex-character target.',
      outputContract: 'SHA-256d digest and inclusive Bitcoin little-endian target decision.',
      validation: 'Final digest can be checked against Node crypto reference vectors; target uses exact 256-bit comparison.',
      faultStates: ['INVALID_80_BYTE_BLOCK_HEADER', 'INVALID_256_BIT_HEX'],
      nextNodes: ['ERROR_DIAGNOSTICS', 'PERFORMANCE_MEASUREMENT'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'ERROR_DIAGNOSTICS',
      inputContract: 'Known synthetic fault code and optional operation context.',
      outputContract: 'Deterministic reject, quarantine, or reconcile disposition.',
      validation: 'Only explicitly mapped fault codes receive an automatic disposition.',
      faultStates: ['UNCLASSIFIED_FAULT_NO_AUTOMATIC_RETRY'],
      nextNodes: ['INTERMEDIATE_STATE_VALIDATION'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'PERFORMANCE_MEASUREMENT',
      inputContract: 'Positive synthetic exercise count and observed elapsed milliseconds.',
      outputContract: 'Synthetic exercises per second; never mining hashes per second.',
      validation: 'Uses supplied observed duration and labels the metric synthetic.',
      faultStates: ['INVALID_PERFORMANCE_OBSERVATION'],
      nextNodes: [],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
    {
      nodeId: 'NONCE_PARTITIONING',
      inputContract: 'Inclusive uint32 start/end nonce values and positive worker count.',
      outputContract: 'Deterministic disjoint inclusive nonce intervals.',
      validation: 'Intervals cover the requested range exactly once; no dispatch is performed.',
      faultStates: ['INVALID_NONCE_RANGE', 'INVALID_WORKER_COUNT'],
      nextNodes: ['INPUT_INTERPRETATION'],
      implementationState: 'SYNTHETIC_REFERENCE_EXECUTABLE_NOT_PRODUCTION_BOUND',
    },
  ]);

export const MINER_001_COMPUTATIONAL_GRAPH_EDGES = Object.freeze([
  ['INPUT_INTERPRETATION', 'WORD_BIT_REPRESENTATION'],
  ['INPUT_INTERPRETATION', 'NONCE_PARTITIONING'],
  ['WORD_BIT_REPRESENTATION', 'ROTATION_PROCESSING'],
  ['WORD_BIT_REPRESENTATION', 'SHIFT_PROCESSING'],
  ['WORD_BIT_REPRESENTATION', 'MODULAR_ADDITION'],
  ['WORD_BIT_REPRESENTATION', 'BOOLEAN_LOGIC'],
  ['ROTATION_PROCESSING', 'BOOLEAN_LOGIC'],
  ['SHIFT_PROCESSING', 'MESSAGE_SCHEDULING'],
  ['MODULAR_ADDITION', 'MESSAGE_SCHEDULING'],
  ['BOOLEAN_LOGIC', 'MESSAGE_SCHEDULING'],
  ['MESSAGE_SCHEDULING', 'COMPRESSION_ROUNDS'],
  ['COMPRESSION_ROUNDS', 'INTERMEDIATE_STATE_VALIDATION'],
  ['INTERMEDIATE_STATE_VALIDATION', 'FINAL_DIGEST_VALIDATION'],
  ['FINAL_DIGEST_VALIDATION', 'PERFORMANCE_MEASUREMENT'],
  ['FINAL_DIGEST_VALIDATION', 'ERROR_DIAGNOSTICS'],
] as const);

function isRecord(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null;
}

function requireBytes(input: unknown): Uint8Array {
  if (!(input instanceof Uint8Array)) throw new TypeError('INVALID_NODE_INPUT');
  return input;
}

function requireWordArray(input: unknown): number[] {
  if (!Array.isArray(input)) throw new TypeError('INVALID_NODE_INPUT');
  return input.map((value) => {
    if (!Number.isInteger(value) || value < 0 || value > 0xffff_ffff) {
      throw new RangeError('INVALID_UINT32');
    }
    return value;
  });
}

export function partitionMiner001NonceRange(
  startNonce: number,
  endNonce: number,
  workerCount: number
): Array<{ workerIndex: number; startNonce: string; endNonce: string }> {
  if (
    !Number.isInteger(startNonce) ||
    !Number.isInteger(endNonce) ||
    startNonce < 0 ||
    endNonce > 0xffff_ffff ||
    startNonce > endNonce
  ) {
    throw new RangeError('INVALID_NONCE_RANGE');
  }
  if (!Number.isInteger(workerCount) || workerCount < 1) {
    throw new RangeError('INVALID_WORKER_COUNT');
  }

  const first = BigInt(startNonce);
  const total = BigInt(endNonce) - first + 1n;
  const count = BigInt(workerCount);
  if (count > total) throw new RangeError('INVALID_WORKER_COUNT');
  const baseSize = total / count;
  const extra = total % count;
  const partitions: Array<{ workerIndex: number; startNonce: string; endNonce: string }> = [];
  let next = first;
  for (let workerIndex = 0; workerIndex < workerCount; workerIndex += 1) {
    const size = baseSize + (BigInt(workerIndex) < extra ? 1n : 0n);
    const end = next + size - 1n;
    partitions.push({
      workerIndex,
      startNonce: next.toString(),
      endNonce: end.toString(),
    });
    next = end + 1n;
  }
  if (next !== BigInt(endNonce) + 1n) throw new Error('NONCE_PARTITION_COVERAGE_FAILURE');
  return partitions;
}

export function executeMiner001Node(nodeId: Miner001NodeId, input: unknown): unknown {
  switch (nodeId) {
    case 'INPUT_INTERPRETATION': {
      const header = requireBytes(input);
      validateMiner001BlockHeader(header);
      return new Uint8Array(header);
    }
    case 'WORD_BIT_REPRESENTATION':
      return requireWordArray(input);
    case 'ROTATION_PROCESSING':
      return executeNode('ROTR32', requireWordArray(input));
    case 'SHIFT_PROCESSING':
      return executeNode('SHR32', requireWordArray(input));
    case 'MODULAR_ADDITION':
      return executeNode('ADD32', requireWordArray(input));
    case 'BOOLEAN_LOGIC': {
      if (!isRecord(input) || typeof input.operation !== 'string') {
        throw new TypeError('INVALID_NODE_INPUT');
      }
      if (!['XOR32', 'AND32', 'NOT32', 'CH32', 'MAJ32'].includes(input.operation)) {
        throw new RangeError('UNKNOWN_NODE_OPERATION');
      }
      return executeNode(input.operation, requireWordArray(input.operands));
    }
    case 'MESSAGE_SCHEDULING': {
      const trace = syntheticDigest(requireBytes(input));
      return trace.passes[0].map((block) => block.schedule);
    }
    case 'COMPRESSION_ROUNDS': {
      const trace = syntheticDigest(requireBytes(input));
      return trace.passes[0].map((block) => block.rounds);
    }
    case 'INTERMEDIATE_STATE_VALIDATION': {
      if (!isRecord(input) || !Array.isArray(input.schedule) || !Array.isArray(input.rounds)) {
        throw new TypeError('INVALID_NODE_INPUT');
      }
      if (input.schedule.length === 0 || input.schedule.length !== input.rounds.length) {
        throw new Error('INVALID_TRACE_STRUCTURE');
      }
      for (let blockIndex = 0; blockIndex < input.schedule.length; blockIndex += 1) {
        const schedule = input.schedule[blockIndex];
        const rounds = input.rounds[blockIndex];
        if (!Array.isArray(schedule) || schedule.length !== 64 || !Array.isArray(rounds) || rounds.length !== 64) {
          throw new Error('INVALID_TRACE_STRUCTURE');
        }
        if (
          !schedule.every((word) => Number.isInteger(word) && word >= 0 && word <= 0xffff_ffff) ||
          !rounds.every(
            (state) =>
              Array.isArray(state) &&
              state.length === 8 &&
              state.every((word) => Number.isInteger(word) && word >= 0 && word <= 0xffff_ffff)
          )
        ) {
          throw new Error('INVALID_TRACE_STRUCTURE');
        }
      }
      return {
        valid: true,
        validation: 'TRACE_STRUCTURE_ONLY_NOT_INDEPENDENT_MATHEMATICAL_VERIFICATION',
        blockCount: input.schedule.length,
      };
    }
    case 'FINAL_DIGEST_VALIDATION': {
      if (!isRecord(input)) throw new TypeError('INVALID_NODE_INPUT');
      const header = requireBytes(input.header);
      validateMiner001BlockHeader(header);
      const result = syntheticDigest(header, true);
      if (input.targetHex === undefined) {
        return { digestHex: result.digest, targetSatisfied: null, classification: result.classification };
      }
      if (typeof input.targetHex !== 'string') throw new TypeError('INVALID_256_BIT_HEX');
      return {
        digestHex: result.digest,
        targetSatisfied: compareMiner001DigestToTarget(result.digest, input.targetHex),
        classification: result.classification,
      };
    }
    case 'ERROR_DIAGNOSTICS': {
      if (!isRecord(input) || typeof input.faultCode !== 'string') {
        throw new TypeError('INVALID_NODE_INPUT');
      }
      const actions: Record<string, string> = {
        INVALID_UINT32: 'REJECT_INPUT',
        INVALID_80_BYTE_BLOCK_HEADER: 'REJECT_HEADER',
        INTERMEDIATE_STATE_MISMATCH: 'QUARANTINE_AND_STOP',
        INVALID_256_BIT_HEX: 'REJECT_TARGET',
        UNCERTAIN_EXECUTION: 'RECONCILE_BEFORE_RETRY',
      };
      return {
        faultCode: input.faultCode,
        disposition: actions[input.faultCode] ?? 'UNCLASSIFIED_FAULT_NO_AUTOMATIC_RETRY',
      };
    }
    case 'PERFORMANCE_MEASUREMENT': {
      if (!isRecord(input)) throw new TypeError('INVALID_NODE_INPUT');
      const { exerciseCount, elapsedMilliseconds } = input;
      if (
        typeof exerciseCount !== 'number' ||
        !Number.isInteger(exerciseCount) ||
        typeof elapsedMilliseconds !== 'number' ||
        !Number.isFinite(elapsedMilliseconds) ||
        exerciseCount < 1 ||
        elapsedMilliseconds <= 0
      ) {
        throw new RangeError('INVALID_PERFORMANCE_OBSERVATION');
      }
      return {
        exerciseCount,
        elapsedMilliseconds,
        syntheticExercisesPerSecond: (exerciseCount / elapsedMilliseconds) * 1000,
        metricClassification: 'SYNTHETIC_EXERCISES_PER_SECOND_NOT_MINING_HASHRATE',
      };
    }
    case 'NONCE_PARTITIONING': {
      if (!isRecord(input)) throw new TypeError('INVALID_NODE_INPUT');
      const { startNonce, endNonce, workerCount } = input;
      return partitionMiner001NonceRange(
        Number(startNonce),
        Number(endNonce),
        Number(workerCount)
      );
    }
  }
}

export function executeMiner001BlockHeaderGraph(
  header: Uint8Array,
  targetHex?: string
): {
  schema: 'leeway.miner001.synthetic-computational-graph.v1';
  headerByteLength: 80;
  digestHex: string;
  targetSatisfied: boolean | null;
  nodeEvidence: Array<{ nodeId: Miner001NodeId; outputSha256: string }>;
  classification: 'SYNTHETIC_REFERENCE_ONLY';
  productionDispatch: false;
} {
  const nodeEvidence: Array<{ nodeId: Miner001NodeId; outputSha256: string }> = [];
  const record = (nodeId: Miner001NodeId, output: unknown) => {
    nodeEvidence.push({
      nodeId,
      outputSha256: createHash('sha256').update(JSON.stringify(output), 'utf8').digest('hex'),
    });
    return output;
  };
  const validatedHeader = record(
    'INPUT_INTERPRETATION',
    executeMiner001Node('INPUT_INTERPRETATION', header)
  ) as Uint8Array;
  const words = new DataView(validatedHeader.buffer, validatedHeader.byteOffset, validatedHeader.byteLength);
  const headerWords = Array.from({ length: 20 }, (_, index) => words.getUint32(index * 4, false));
  record('WORD_BIT_REPRESENTATION', executeMiner001Node('WORD_BIT_REPRESENTATION', headerWords));
  const schedule = record(
    'MESSAGE_SCHEDULING',
    executeMiner001Node('MESSAGE_SCHEDULING', validatedHeader)
  );
  const rounds = record(
    'COMPRESSION_ROUNDS',
    executeMiner001Node('COMPRESSION_ROUNDS', validatedHeader)
  );
  record('INTERMEDIATE_STATE_VALIDATION', executeMiner001Node('INTERMEDIATE_STATE_VALIDATION', { schedule, rounds }));
  const finalDigestOutput = executeMiner001Node('FINAL_DIGEST_VALIDATION', {
    header: validatedHeader,
    targetHex,
  });
  if (
    !isRecord(finalDigestOutput) ||
    typeof finalDigestOutput.digestHex !== 'string' ||
    (finalDigestOutput.targetSatisfied !== null && typeof finalDigestOutput.targetSatisfied !== 'boolean')
  ) {
    throw new Error('INVALID_FINAL_DIGEST_NODE_OUTPUT');
  }
  const finalDigest = {
    digestHex: finalDigestOutput.digestHex,
    targetSatisfied: finalDigestOutput.targetSatisfied,
  };
  const referenceDigestBytes = sha256dReference(validatedHeader);
  const independentDigest = toLowerHex(referenceDigestBytes);
  if (finalDigest.digestHex !== independentDigest) throw new Error('FINAL_DIGEST_REFERENCE_MISMATCH');
  if (targetHex !== undefined) {
    const numericDigest = Array.from(referenceDigestBytes)
      .reverse()
      .reduce((value, byte) => (value << 8n) | BigInt(byte), 0n);
    const numericTarget = BigInt(`0x${targetHex}`);
    const independentTargetSatisfied = numericDigest <= numericTarget;
    if (finalDigest.targetSatisfied !== independentTargetSatisfied) {
      throw new Error('TARGET_COMPARISON_REFERENCE_MISMATCH');
    }
  }
  record('FINAL_DIGEST_VALIDATION', {
    ...finalDigest,
    independentDigest,
    independentReferenceMatched: true,
  });
  record('ROTATION_PROCESSING', executeMiner001Node('ROTATION_PROCESSING', [headerWords[0], 7]));
  record('SHIFT_PROCESSING', executeMiner001Node('SHIFT_PROCESSING', [headerWords[1], 3]));
  record('MODULAR_ADDITION', executeMiner001Node('MODULAR_ADDITION', [headerWords[0], headerWords[1]]));
  record(
    'BOOLEAN_LOGIC',
    executeMiner001Node('BOOLEAN_LOGIC', { operation: 'CH32', operands: headerWords.slice(0, 3) })
  );
  const nonceStart = words.getUint32(76, true);
  const nonceEnd = Math.min(nonceStart + 9, 0xffff_ffff);
  const nonceWorkers = Math.min(3, nonceEnd - nonceStart + 1);
  record('NONCE_PARTITIONING', partitionMiner001NonceRange(nonceStart, nonceEnd, nonceWorkers));
  record('ERROR_DIAGNOSTICS', executeMiner001Node('ERROR_DIAGNOSTICS', { faultCode: 'INVALID_UINT32' }));

  return {
    schema: 'leeway.miner001.synthetic-computational-graph.v1',
    headerByteLength: 80,
    digestHex: finalDigest.digestHex,
    targetSatisfied: finalDigest.targetSatisfied,
    nodeEvidence,
    classification: 'SYNTHETIC_REFERENCE_ONLY',
    productionDispatch: false,
  };
}
