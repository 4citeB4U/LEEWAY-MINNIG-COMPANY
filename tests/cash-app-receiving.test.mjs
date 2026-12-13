/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TESTS.TREASURY.CASHAPP
TAG: LEEWAY.TESTS.CASHAPP.BITCOIN.RECEIVING.V1
5WH:
  WHAT: Cash App Bitcoin receiving address validation and replacement tests
  WHY: Verify P2WPKH mainnet checksum validation and approval epoch invalidation
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: tests/cash-app-receiving.test.mjs
  WHEN: 2026-12-12
  HOW: Uses the consensus BIP173 vector and ephemeral atomic persistence
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-cfo-treasury, agent-wallet-ledger
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LEEWAY-MINNIG-COMPANY
LICENSE: PROPRIETARY
*/

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  validateCashAppP2wpkhAddress,
  replaceCashAppReceivingConfig,
  readCashAppReceivingConfig,
} from '../server/cashAppReceiving.ts';

test('accepts a consensus Bech32 mainnet P2WPKH address', () => {
  const result = validateCashAppP2wpkhAddress(
    'bc1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq9e75rs'
  );
  assert.equal(result.valid, true);
  assert.equal(result.reasonCode, 'CASH_APP_ADDRESS_VALID_MAINNET_P2WPKH');
});

test('rejects wrong network, witness version and invalid checksum', () => {
  assert.equal(
    validateCashAppP2wpkhAddress(
      'tb1qw508d6qejxtdg4y5r3zarvary0c5xw7kjxqad'
    ).valid,
    false
  );
  assert.equal(
    validateCashAppP2wpkhAddress(
      'bc1pw508d6qejxtdg4y5r3zarvary0c5xw7kw0q5'
    ).valid,
    false
  );
  assert.equal(
    validateCashAppP2wpkhAddress(
      'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3u'
    ).valid,
    false
  );
});

test('replacement persists and advances the destination approval epoch', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'leeway-cashapp-'));
  try {
    const first = replaceCashAppReceivingConfig(
      dir,
      {
        address: 'bc1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq9e75rs',
        receivingLimitSats: 10_000_000,
      },
      'usr-creator'
    );
    assert.equal(first.ok, true);
    assert.equal(first.config.destinationApprovalEpoch, 1);
    assert.equal(first.config.receivingLimit.sats, 10_000_000);

    const replacement = replaceCashAppReceivingConfig(
      dir,
      {
        address: 'bc1qqyqszqgpqyqszqgpqyqszqgpqyqszqgpyfl4f3',
        receivingLimitSats: 20_000_000,
      },
      'usr-creator'
    );
    assert.equal(replacement.ok, true);
    assert.equal(replacement.approvalsInvalidated, true);
    assert.equal(replacement.config.destinationApprovalEpoch, 2);

    const stored = readCashAppReceivingConfig(dir);
    assert.equal(stored.destinationApprovalEpoch, 2);
    assert.equal(stored.receivingAddress, 'bc1qqyqszqgpqyqszqgpqyqszqgpqyqszqgpyfl4f3');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
