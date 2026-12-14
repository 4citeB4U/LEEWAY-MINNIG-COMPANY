/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.MATHEMATICS.REFERENCE
TAG: LEEWAY.MINER001.INDEPENDENT.REFERENCE.ORACLE
5WH:
  WHAT: Provide an isolated BigInt/Node-crypto oracle for synthetic verification of Miner-001 executable nodes.
  WHY: Keep expected outputs independent of the employee's executable 32-bit implementation.
  WHO: LeeWay Mining Company synthetic qualification harness; not a production execution provider.
  WHERE: server/miner001/referenceOracle.ts
  WHEN: 2026-12-13
  HOW: Validate fixed-width inputs, calculate reference operations with BigInt, and compare exact digest bytes and targets.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-lce-orchestrator, agent-compliance-veritas
AUTHORITY: Independent synthetic oracle only; original LCE remains the production mathematical authority.
LICENSE: PROPRIETARY
*/

import { createHash } from 'node:crypto';

const WORD_MASK = 0xffff_ffffn;

export type Miner001ReferenceOperation =
  | 'ROTR32'
  | 'SHR32'
  | 'ADD32'
  | 'XOR32'
  | 'AND32'
  | 'NOT32'
  | 'CH32'
  | 'MAJ32'
  | 'SIGMA0'
  | 'SIGMA1'
  | 'sigma0'
  | 'sigma1'
  | 'ADD32_THEN_XOR32';

function assertWord(value: number): bigint {
  if (!Number.isInteger(value) || value < 0 || value > 0xffff_ffff) {
    throw new RangeError('INVALID_UINT32');
  }
  return BigInt(value);
}

function assertCount(value: number): bigint {
  if (!Number.isInteger(value) || value < 0 || value > 32) {
    throw new RangeError('INVALID_BIT_COUNT');
  }
  return BigInt(value);
}

function rotateRight(value: bigint, count: bigint): bigint {
  return ((value >> count) | (value << (32n - count))) & WORD_MASK;
}

function normalizeArity(operation: Miner001ReferenceOperation, input: readonly number[]): void {
  const valid =
    operation === 'ADD32'
      ? input.length >= 2 && input.length <= 5
      : operation === 'XOR32'
        ? input.length >= 2 && input.length <= 3
        : operation === 'AND32'
          ? input.length === 2
          : operation === 'CH32' || operation === 'MAJ32' || operation === 'ADD32_THEN_XOR32'
            ? input.length === 3
            : operation === 'ROTR32' || operation === 'SHR32'
              ? input.length === 2
              : input.length === 1;
  if (!valid) throw new RangeError('INVALID_NODE_ARITY');
}

export function evaluateMiner001ReferenceNode(
  operation: Miner001ReferenceOperation,
  input: readonly number[]
): number {
  normalizeArity(operation, input);
  const words = input.map(assertWord);
  const [x = 0n, y = 0n, z = 0n] = words;
  let result: bigint;

  switch (operation) {
    case 'ROTR32':
      result = rotateRight(x, assertCount(input[1]));
      break;
    case 'SHR32':
      result = x >> assertCount(input[1]);
      break;
    case 'ADD32':
      result = words.reduce((sum, word) => (sum + word) & WORD_MASK, 0n);
      break;
    case 'XOR32':
      result = words.reduce((accumulator, word) => accumulator ^ word, 0n);
      break;
    case 'AND32':
      result = x & y;
      break;
    case 'NOT32':
      result = WORD_MASK ^ x;
      break;
    case 'CH32':
      result = (x & y) | ((WORD_MASK ^ x) & z);
      break;
    case 'MAJ32':
      result = (x & y) | (x & z) | (y & z);
      break;
    case 'SIGMA0':
      result = rotateRight(x, 2n) ^ rotateRight(x, 13n) ^ rotateRight(x, 22n);
      break;
    case 'SIGMA1':
      result = rotateRight(x, 6n) ^ rotateRight(x, 11n) ^ rotateRight(x, 25n);
      break;
    case 'sigma0':
      result = rotateRight(x, 7n) ^ rotateRight(x, 18n) ^ (x >> 3n);
      break;
    case 'sigma1':
      result = rotateRight(x, 17n) ^ rotateRight(x, 19n) ^ (x >> 10n);
      break;
    case 'ADD32_THEN_XOR32':
      result = (((x + y) & WORD_MASK) ^ z) & WORD_MASK;
      break;
  }

  return Number(result & WORD_MASK);
}

export function sha256Reference(bytes: Uint8Array): Uint8Array {
  return createHash('sha256').update(bytes).digest();
}

export function sha256dReference(bytes: Uint8Array): Uint8Array {
  return sha256Reference(sha256Reference(bytes));
}

export function toLowerHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function compareMiner001DigestToTarget(
  digestHex: string,
  targetHex: string,
  byteOrder: 'BITCOIN_LITTLE_ENDIAN' | 'BIG_ENDIAN' = 'BITCOIN_LITTLE_ENDIAN'
): boolean {
  const validHex = /^[a-f\d]{64}$/i;
  if (!validHex.test(digestHex) || !validHex.test(targetHex)) {
    throw new RangeError('INVALID_256_BIT_HEX');
  }
  const numericDigestHex =
    byteOrder === 'BITCOIN_LITTLE_ENDIAN'
      ? digestHex.match(/../g)?.reverse().join('')
      : digestHex;
  if (!numericDigestHex) throw new RangeError('INVALID_256_BIT_HEX');
  return BigInt(`0x${numericDigestHex}`) <= BigInt(`0x${targetHex}`);
}

export function validateMiner001BlockHeader(header: Uint8Array): void {
  if (!(header instanceof Uint8Array) || header.byteLength !== 80) {
    throw new RangeError('INVALID_80_BYTE_BLOCK_HEADER');
  }
}

export const MINER_001_PROTECTED_MATHEMATICAL_RULES = Object.freeze([
  'SHA-256 operates on unsigned 32-bit words.',
  'ADD32 is addition modulo 2^32.',
  'ROTR32 and SHR32 use exact 32-bit logical semantics.',
  'SHA-256 uses the published fixed IV and round constants.',
  'SHA-256d is SHA-256(SHA-256(header bytes)).',
  'Bitcoin proof-of-work acceptance reverses raw SHA-256d bytes to the little-endian uint256 and compares inclusively to the big-endian target value.',
]);

export const MINER_001_PROTECTED_RULESET_SHA256 = createHash('sha256')
  .update(JSON.stringify(MINER_001_PROTECTED_MATHEMATICAL_RULES), 'utf8')
  .digest('hex');
