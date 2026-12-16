/*
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.TEST.TREASURY.KRAKEN
 * TAG: LEEWAY.MINING.TREASURY.KRAKEN.MONITOR.TEST.V1
 * 5WH:
 * WHAT: Offline regression and denial tests for the Kraken monitoring adapter.
 * WHY: Prove the candidate's restricted read surface without real financial requests.
 * WHO: Leonard Lee — The Creator / LeeWay Industries; ChatGPT outside support contributor.
 * WHERE: tests/kraken-treasury-monitor.test.mjs
 * WHEN: 2026-12-16
 * HOW: Synthetic in-process HTTP responses, explicit request inspection and negative cases.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: agent-cfo-treasury, agent-wallet-ledger
 * AUTHORITY: LeeWay Standards; original Mining Company Treasury.
 * LICENSE: PROPRIETARY
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { createKrakenTreasuryMonitor } from '../server/krakenTreasuryMonitor.mjs';

const key = 'SYNTHETIC_TEST_KEY';
const secret = Buffer.alloc(32, 7).toString('base64');
// This is a synthetic API key shape, not a usable credential.
const apiKey = key.replaceAll('_', '');
const make = ({ permissions = ['query-funds', 'query-ledger'], expiry = '0',
  balance = { XXBT: '3.12500000', ZUSD: '0.00' }, count = 2,
  nonceValues, responseOverride } = {}) => {
  const calls = [];
  let n = 0;
  const monitor = createKrakenTreasuryMonitor({
    getCredential: async () => ({ apiKey, apiSecret: secret }),
    nextNonce: async () => nonceValues ? nonceValues[n++] : String(++n),
    transport: async (url, options) => {
      calls.push({ url, options });
      const path = new URL(url).pathname;
      const nonce = new URLSearchParams(options.body).get('nonce');
      const hash = createHash('sha256').update(nonce + options.body).digest();
      const expected = createHmac('sha512', Buffer.from(secret, 'base64'))
        .update(Buffer.concat([Buffer.from(path), hash])).digest('base64');
      assert.equal(options.headers['API-Sign'], expected);
      assert.equal(options.headers['API-Key'], apiKey);
      assert.equal(options.redirect, 'error');
      assert.equal(new URL(url).origin, 'https://api.kraken.com');
      if (responseOverride) {
        const response = responseOverride(path);
        if (response) return response;
      }
      let result;
      if (path.endsWith('/GetApiKeyInfo')) result = {
        permissions, validUntil: expiry, apiKey, iban: 'PRIVATE_FIXTURE'
      };
      else if (path.endsWith('/Balance')) result = balance;
      else if (path.endsWith('/Ledgers')) {
        assert.equal(new URLSearchParams(options.body).get('type'), 'deposit');
        result = { count, ledger: {
          LTEST1: { asset: 'XXBT', type: 'deposit', refid: 'DTEST1',
            time: 1234567890, amount: '3.12500000', fee: '0.00000000', balance: '3.12500000' },
          LTEST2: { asset: 'ZUSD', type: 'deposit', refid: 'DTEST2',
            time: 1234567890, amount: '50.00', fee: '0.00', balance: '50.00' }
        }};
      } else assert.fail('Unexpected endpoint');
      return new Response(JSON.stringify({ error: [], result }));
    }
  });
  return { monitor, calls };
};

test('read-only candidate observes exact balances and BTC deposits; never claims payout', async () => {
  const { monitor, calls } = make();
  const result = await monitor.snapshot();
  assert.deepEqual(result.balances, { BTC: '3.12500000', USD: '0.00' });
  assert.equal(result.depositLedger.entries.length, 1);
  assert.equal(result.depositLedger.entries[0].amountBtc, '3.12500000');
  assert.equal(result.depositLedger.complete, true);
  assert.equal(result.rewardReconciliation, 'NOT_ESTABLISHED');
  assert.equal(result.directCoinbaseAcceptance, 'NOT_ESTABLISHED');
  assert.equal(result.payoutAuthorized, false);
  assert.equal(result.spendingConfigured, false);
  assert.equal(calls.length, 3);
  assert.deepEqual(calls.map(c => new URL(c.url).pathname),
    ['/0/private/GetApiKeyInfo', '/0/private/Balance', '/0/private/Ledgers']);
  assert.deepEqual(Object.keys(monitor), ['snapshot']);
  assert.ok(!JSON.stringify(result).includes(apiKey));
  assert.ok(!JSON.stringify(result).includes('PRIVATE_FIXTURE'));
});

test('missing required and extra permissions stop before balance or ledger', async () => {
  for (const permissions of [
    ['query-funds'], ['query-funds', 'query-ledger', 'withdraw-funds'],
    ['query-funds', 'query-ledger', 'modify-trades'],
    ['query-funds', 'query-ledger', 'future-unknown-scope']
  ]) {
    const { monitor, calls } = make({ permissions });
    await assert.rejects(monitor.snapshot(), /KRAKEN_PERMISSION_POLICY_DENIED/);
    assert.equal(calls.length, 1);
  }
});

test('expired or unknown expiry is denied', async () => {
  for (const [expiry, expected] of [['1', /KRAKEN_KEY_EXPIRED/], ['invalid', /KRAKEN_KEY_EXPIRY_UNKNOWN/]]) {
    const { monitor, calls } = make({ expiry });
    await assert.rejects(monitor.snapshot(), expected);
    assert.equal(calls.length, 1);
  }
});

test('absent currency is unknown, not fabricated zero; incomplete ledger is labelled', async () => {
  const { monitor } = make({ balance: {}, count: 20 });
  const result = await monitor.snapshot();
  assert.deepEqual(result.balances, { BTC: null, USD: null });
  assert.equal(result.depositLedger.complete, false);
});

test('malformed balance and duplicate currency aliases fail closed', async () => {
  for (const [balance, expected] of [
    [{ XXBT: 3.125 }, /KRAKEN_INVALID_AMOUNT/],
    [{ XXBT: '3.125', BTC: '3.125' }, /KRAKEN_BALANCE_ALIAS_AMBIGUOUS/]
  ]) {
    await assert.rejects(make({ balance }).monitor.snapshot(), expected);
  }
});

test('nonmonotonic nonce denies the next request', async () => {
  const { monitor, calls } = make({ nonceValues: ['1', '1'] });
  await assert.rejects(monitor.snapshot(), /KRAKEN_NONCE_INVALID/);
  assert.equal(calls.length, 1);
});

test('provider failure does not disclose raw provider response', async () => {
  const { monitor, calls } = make({ responseOverride: path => path.endsWith('/GetApiKeyInfo')
    ? new Response(JSON.stringify({ error: ['PRIVATE_FIXTURE'], result: {} })) : null });
  await assert.rejects(monitor.snapshot(), /^Error: KRAKEN_OBSERVATION_FAILED$/);
  assert.equal(calls.length, 1);
});

test('oversized response denied', async () => {
  const { monitor } = make({ responseOverride: () => new Response('x'.repeat(512 * 1024 + 1)) });
  await assert.rejects(monitor.snapshot(), /KRAKEN_OBSERVATION_FAILED/);
});

test('missing composition binding is denied before any operation', () => {
  assert.throws(() => createKrakenTreasuryMonitor(), /KRAKEN_TRUSTED_BINDING_REQUIRED/);
});

test('custody errors are redacted and no provider request is performed', async () => {
  const transport = async () => assert.fail('Unexpected request');
  for (const [getCredential, nextNonce, expected] of [
    [async () => { throw new Error('PRIVATE_FIXTURE'); }, async () => '1', /KRAKEN_CREDENTIAL_UNAVAILABLE/],
    [async () => ({ apiKey, apiSecret: secret }), async () => { throw new Error('PRIVATE_FIXTURE'); }, /KRAKEN_NONCE_UNAVAILABLE/]
  ]) {
    const monitor = createKrakenTreasuryMonitor({ getCredential, nextNonce, transport });
    await assert.rejects(monitor.snapshot(), error => expected.test(error.message) && !error.message.includes('PRIVATE_FIXTURE'));
  }
});
