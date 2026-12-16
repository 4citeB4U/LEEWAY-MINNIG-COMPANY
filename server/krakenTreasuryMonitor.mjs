/*
 * ROBERT — ChatGPT outside support contributor (header correction, 2026-12-16).
 * LEEWAY HEADER — DO NOT REMOVE
 * REGION: WORKFORCE.SERVER.TREASURY.KRAKEN
 * TAG: LEEWAY.MINING.TREASURY.KRAKEN.MONITOR.V1
 * 5WH:
 * WHAT: Restricted Kraken Spot balance and deposit-ledger observation adapter.
 * WHY: Prepare independent mining reward reconciliation without spending or payout mutation.
 * WHO: Leonard Lee — The Creator / LeeWay Industries; ChatGPT outside support contributor.
 * WHERE: server/krakenTreasuryMonitor.mjs
 * WHEN: 2026-12-16
 * HOW: Fixed official read endpoints, signed requests, injected credential and durable nonce custody,
 *      strict permission checks, bounded responses and narrow financial observations.
 * OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
 * AGENTS: agent-cfo-treasury, agent-wallet-ledger
 * AUTHORITY: LeeWay Standards; original Mining Company Treasury and Runtime Fabric.
 * LICENSE: PROPRIETARY
 */
import { createHash, createHmac } from 'node:crypto';

const origin = 'https://api.kraken.com';
const paths = Object.freeze({
  permissions: '/0/private/GetApiKeyInfo',
  balance: '/0/private/Balance',
  ledger: '/0/private/Ledgers'
});
const allowedPermissions = new Set(['query-funds', 'query-ledger']);
const maxResponse = 512 * 1024;
const decimal = /^(?:0|[1-9][0-9]{0,29})(?:\.[0-9]{1,18})?$/;
const signedDecimal = /^-?(?:0|[1-9][0-9]{0,29})(?:\.[0-9]{1,18})?$/;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = code => { throw new Error(code); };
const exactDecimal = (value, signed = false) => {
  if (typeof value !== 'string' || !(signed ? signedDecimal : decimal).test(value)) {
    fail('KRAKEN_INVALID_AMOUNT');
  }
  return value;
};
const safeId = value => {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value)) {
    fail('KRAKEN_INVALID_REFERENCE');
  }
  return value;
};

async function readBounded(response) {
  if (!response.ok || !response.body) fail('KRAKEN_HTTP_FAILURE');
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxResponse) fail('KRAKEN_RESPONSE_LIMIT');
      chunks.push(Buffer.from(value));
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  let payload;
  try { payload = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { fail('KRAKEN_INVALID_JSON'); }
  if (!record(payload) || !Array.isArray(payload.error) || payload.error.length !== 0 ||
      !record(payload.result)) fail('KRAKEN_API_FAILURE');
  return payload.result;
}

/**
 * Trusted composition only: never expose credential/nonce callbacks or transport selection
 * through HTTP/MCP request parameters. The caller must bind tenant-specific custody and
 * an exclusive durable nonce allocator before deployment. A snapshot is not a receipt,
 * payout authorization, or proof of mining income.
 */
export function createKrakenTreasuryMonitor({ getCredential, nextNonce, transport = globalThis.fetch } = {}) {
  if (typeof getCredential !== 'function' || typeof nextNonce !== 'function' ||
      typeof transport !== 'function') fail('KRAKEN_TRUSTED_BINDING_REQUIRED');
  let busy = false;
  let lastNonce = 0n;

  async function snapshot() {
    if (busy) fail('KRAKEN_MONITOR_BUSY');
    busy = true;
    try {
      let credential;
      try { credential = await getCredential(); }
      catch { fail('KRAKEN_CREDENTIAL_UNAVAILABLE'); }
      if (!record(credential) || typeof credential.apiKey !== 'string' ||
          !/^[A-Za-z0-9+/=]{1,256}$/.test(credential.apiKey) ||
          typeof credential.apiSecret !== 'string' ||
          !/^[A-Za-z0-9+/]+={0,2}$/.test(credential.apiSecret)) {
        fail('KRAKEN_CREDENTIAL_UNBOUND');
      }
      const secret = Buffer.from(credential.apiSecret, 'base64');
      try {
        if (secret.length < 16 || secret.length > 256 ||
            secret.toString('base64').replace(/=+$/, '') !== credential.apiSecret.replace(/=+$/, '')) {
          fail('KRAKEN_CREDENTIAL_INVALID');
        }
        const request = async (kind, params = {}) => {
          const path = paths[kind];
          if (!Object.hasOwn(paths, kind)) fail('KRAKEN_OPERATION_DENIED');
          let nonce;
          try { nonce = await nextNonce(); }
          catch { fail('KRAKEN_NONCE_UNAVAILABLE'); }
          if (typeof nonce !== 'string' || !/^[1-9][0-9]{0,18}$/.test(nonce) ||
              BigInt(nonce) <= lastNonce || BigInt(nonce) > 9223372036854775807n) {
            fail('KRAKEN_NONCE_INVALID');
          }
          lastNonce = BigInt(nonce);
          const body = new URLSearchParams({ nonce, ...params }).toString();
          const digest = createHash('sha256').update(nonce + body).digest();
          const signature = createHmac('sha512', secret).update(path).update(digest).digest('base64');
          let response;
          const signal = AbortSignal.timeout(10000);
          try {
            response = await transport(origin + path, {
              method: 'POST', redirect: 'error', signal,
              headers: { 'API-Key': credential.apiKey, 'API-Sign': signature,
                'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
              body
            });
            return await readBounded(response);
          } catch {
            // Do not propagate transport errors, headers, account identifiers or provider payloads.
            fail('KRAKEN_OBSERVATION_FAILED');
          }
        };
        const info = await request('permissions');
        if (!Array.isArray(info.permissions) ||
            info.permissions.some(p => !allowedPermissions.has(p)) ||
            ![...allowedPermissions].every(p => info.permissions.includes(p))) {
          fail('KRAKEN_PERMISSION_POLICY_DENIED');
        }
        if (typeof info.validUntil !== 'string' || !/^[0-9]{1,20}$/.test(info.validUntil)) {
          fail('KRAKEN_KEY_EXPIRY_UNKNOWN');
        }
        if (BigInt(info.validUntil) !== 0n &&
            BigInt(info.validUntil) <= BigInt(Math.floor(Date.now() / 1000))) {
          fail('KRAKEN_KEY_EXPIRED');
        }
        const balance = await request('balance');
        const ledger = await request('ledger', { type: 'deposit', ofs: '0' });
        if (!record(ledger.ledger) || !Number.isSafeInteger(ledger.count) || ledger.count < 0 ||
            Object.keys(ledger.ledger).length > ledger.count) fail('KRAKEN_LEDGER_INVALID');
        const deposits = [];
        for (const [id, entry] of Object.entries(ledger.ledger)) {
          if (!record(entry) || entry.type !== 'deposit') fail('KRAKEN_LEDGER_INVALID');
          if (!['XXBT', 'XBT', 'BTC'].includes(entry.asset)) continue;
          if (!Number.isFinite(entry.time) || entry.time < 0) fail('KRAKEN_LEDGER_TIME_INVALID');
          deposits.push({ ledgerId: safeId(id), referenceId: safeId(entry.refid),
            timeUnix: entry.time, amountBtc: exactDecimal(entry.amount),
            feeBtc: exactDecimal(entry.fee), balanceBtc: exactDecimal(entry.balance, true) });
        }
        const selectBalance = aliases => {
          const present = aliases.filter(key => Object.hasOwn(balance, key));
          if (present.length > 1) fail('KRAKEN_BALANCE_ALIAS_AMBIGUOUS');
          return present.length ? exactDecimal(balance[present[0]], true) : null;
        };
        return {
          schemaVersion: 'leeway.treasury.kraken.observation.v1',
          provider: 'KRAKEN', observedAtUtc: new Date().toISOString(),
          access: 'READ_ONLY', permissions: [...allowedPermissions],
          balances: { BTC: selectBalance(['XXBT', 'XBT', 'BTC']), USD: selectBalance(['ZUSD', 'USD']) },
          depositLedger: { entries: deposits, offset: 0, count: ledger.count,
            complete: Object.keys(ledger.ledger).length === ledger.count },
          rewardReconciliation: 'NOT_ESTABLISHED',
          directCoinbaseAcceptance: 'NOT_ESTABLISHED',
          payoutAuthorized: false, spendingConfigured: false
        };
      } finally { secret.fill(0); }
    } finally { busy = false; }
  }
  return Object.freeze({ snapshot });
}
