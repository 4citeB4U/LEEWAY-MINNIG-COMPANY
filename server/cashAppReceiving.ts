/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.SERVER.TREASURY.RECEIVING
TAG: LEEWAY.MINING.CASHAPP.BITCOIN.RECEIVING.V1
5WH:
  WHAT: Creator-configurable Cash App Personal native-SegWit Bitcoin receiving configuration
  WHY: Provide a replaceable P2WPKH receive destination without exposing spending authority
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: server/cashAppReceiving.ts
  WHEN: 2026-12-12
  HOW: Uses consensus Bech32 checksum validation and atomic local persistence with approval epoch invalidation
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-cfo-treasury, agent-wallet-ledger
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LEEWAY-MINNIG-COMPANY
LICENSE: PROPRIETARY
*/

import path from 'node:path';
import { bech32 } from 'bech32';
import {
  atomicWriteJsonFile,
  readJsonFileOrDetectCorruption,
} from './runtimeContracts.ts';

export interface CashAppReceivingConfig {
  schemaVersion: 'leeway.treasury.cash-app-receiving.v1';
  provider: 'CASH_APP_PERSONAL';
  asset: 'BTC';
  network: 'BITCOIN_MAINNET';
  preferredFormat: 'NATIVE_SEGWIT_P2WPKH';
  addressPrefix: 'bc1q';
  receivingAddress: string | null;
  receivingLimit: {
    unit: 'BTC';
    configured: boolean;
    sats: number | null;
  };
  disposition: 'HOLD_UNTIL_CREATOR_DECISION';
  bankSettlement: 'CASH_APP_EXISTING_LINKED_BANK_SETTINGS';
  destinationApprovalEpoch: number;
  updatedAtUtc: string | null;
  configuredBySub: string | null;
  neverCreatesApiDependency: true;
}

const DEFAULT_CONFIG: CashAppReceivingConfig = {
  schemaVersion: 'leeway.treasury.cash-app-receiving.v1',
  provider: 'CASH_APP_PERSONAL',
  asset: 'BTC',
  network: 'BITCOIN_MAINNET',
  preferredFormat: 'NATIVE_SEGWIT_P2WPKH',
  addressPrefix: 'bc1q',
  receivingAddress: null,
  receivingLimit: {
    unit: 'BTC',
    configured: false,
    sats: null,
  },
  disposition: 'HOLD_UNTIL_CREATOR_DECISION',
  bankSettlement: 'CASH_APP_EXISTING_LINKED_BANK_SETTINGS',
  destinationApprovalEpoch: 0,
  updatedAtUtc: null,
  configuredBySub: null,
  neverCreatesApiDependency: true,
};

function bech32Verify(address: string): { witnessVersion: number; witnessProgram: Buffer } | null {
  if (address.length < 14 || address.length > 90 || address !== address.toLowerCase()) return null;
  try {
    const decoded = bech32.decode(address, 90);
    if (decoded.prefix !== 'bc') return null;
    if (decoded.words.length < 2 || decoded.words[0] !== 0) return null;
    const witnessProgram = Buffer.from(bech32.fromWords(decoded.words.slice(1)));
    if (witnessProgram.length !== 20) return null;
    return { witnessVersion: 0, witnessProgram };
  } catch {
    return null;
  }
}

export function validateCashAppP2wpkhAddress(address: string): {
  valid: boolean;
  reasonCode: string;
  detail: string;
} {
  const normalized = address.trim();
  if (!normalized.startsWith('bc1q')) {
    return {
      valid: false,
      reasonCode: 'CASH_APP_ADDRESS_NETWORK_FORMAT_INVALID',
      detail: 'Cash App receiving address must be a Bitcoin mainnet native SegWit P2WPKH address beginning with bc1q.',
    };
  }
  const decoded = bech32Verify(normalized);
  if (!decoded) {
    return {
      valid: false,
      reasonCode: 'CASH_APP_ADDRESS_CHECKSUM_INVALID',
      detail: 'Bitcoin Bech32 checksum, witness version or 20-byte P2WPKH witness program validation failed.',
    };
  }
  return {
    valid: true,
    reasonCode: 'CASH_APP_ADDRESS_VALID_MAINNET_P2WPKH',
    detail: 'Validated Bitcoin mainnet native SegWit P2WPKH witness address.',
  };
}

function configPath(baseDir: string): string {
  return path.resolve(baseDir, '.leeway-local-staging', 'cash-app-receiving.json');
}

export function readCashAppReceivingConfig(baseDir = process.cwd(), now = new Date().toISOString()) {
  const parsed = readJsonFileOrDetectCorruption<CashAppReceivingConfig>(
    configPath(baseDir),
    DEFAULT_CONFIG
  );
  return {
    ...DEFAULT_CONFIG,
    ...parsed,
    observedAtUtc: now,
  };
}

export function replaceCashAppReceivingConfig(
  baseDir: string,
  input: { address: string; receivingLimitSats?: number | null },
  principalSub: string
): { ok: true; config: CashAppReceivingConfig; approvalsInvalidated: boolean } | { ok: false; httpStatus: 400; reasonCode: string; detail: string } {
  const validation = validateCashAppP2wpkhAddress(input.address);
  if (!validation.valid) {
    return { ok: false, httpStatus: 400, reasonCode: validation.reasonCode, detail: validation.detail };
  }

  let receivingLimit: CashAppReceivingConfig['receivingLimit'] = {
    unit: 'BTC',
    configured: false,
    sats: null,
  };
  if (input.receivingLimitSats !== undefined && input.receivingLimitSats !== null) {
    if (!Number.isSafeInteger(input.receivingLimitSats) || input.receivingLimitSats <= 0) {
      return {
        ok: false,
        httpStatus: 400,
        reasonCode: 'CASH_APP_RECEIVING_LIMIT_INVALID',
        detail: 'Receiving limit must be a positive integer number of satoshis.',
      };
    }
    receivingLimit = { unit: 'BTC', configured: true, sats: input.receivingLimitSats };
  }

  const previous = readCashAppReceivingConfig(baseDir);
  const addressChanged =
    previous.receivingAddress !== null &&
    previous.receivingAddress !== input.address.trim();
  const now = new Date().toISOString();
  const config: CashAppReceivingConfig = {
    ...DEFAULT_CONFIG,
    receivingAddress: input.address.trim(),
    receivingLimit,
    destinationApprovalEpoch:
      previous.destinationApprovalEpoch + (addressChanged || previous.receivingAddress === null ? 1 : 0),
    updatedAtUtc: now,
    configuredBySub: principalSub,
  };
  atomicWriteJsonFile(configPath(baseDir), config);
  return { ok: true, config, approvalsInvalidated: addressChanged || previous.receivingAddress === null };
}
