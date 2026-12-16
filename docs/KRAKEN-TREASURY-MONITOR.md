<!--
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.DOCS.TREASURY.KRAKEN
TAG: LEEWAY.MINING.TREASURY.KRAKEN.INTEGRATION.V1
5WH:
WHAT = Document the candidate Kraken read-only monitoring binding and outstanding settlement gates.
WHY = Preserve independent mining and prevent unapproved financial action.
WHO = Leonard Lee — The Creator / LeeWay Industries; ChatGPT outside support contributor.
WHERE = docs/KRAKEN-TREASURY-MONITOR.md
WHEN = 2026-12-16
HOW = Original Treasury owner, provider allowlist, secret custody, isolated tests and qualified Runtime composition.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-cfo-treasury, agent-wallet-ledger
AUTHORITY: LeeWay Standards and existing Runtime Fabric/Treasury contracts
LICENSE: PROPRIETARY
-->
# Kraken Treasury monitor — source candidate

Parent: [Mining Company issue #1](https://github.com/4citeB4U/LEEWAY-MINNIG-COMPANY/issues/1), [Directive 061](https://github.com/4citeB4U/LeeWay-Engineering/issues/14).
Base: 46f0ae66bab6c88bd39883ba9533db6fe61753a5.
Creator selected Kraken for qualification. Existing Cash App configuration and active payout are unchanged. No account, destination, bank or private identifiers are embedded.

## Implementation
The new server-side module is an injectable, finite read-only Spot REST observation adapter, not an independent authority or public MCP service. It uses Kraken's documented authenticated GetApiKeyInfo, Balance and Ledgers endpoints. It returns exact decimal strings, a bounded first deposit-ledger page, and explicit incomplete/unverified states. It rejects unapproved key permissions, expired or unknown expiry, invalid nonce, malformed data, redirects and provider failures. The module has no mutation, mining, payout authorization, secret persistence or receipt-writing interface.

Trusted Runtime composition must inject a tenant-bound credential reader and exclusive durable monotonic nonce allocator. Do not bind these callbacks to user-provided request data, reuse credentials in parallel processes, print signed requests, or persist private observations in GitHub. Call only after original authenticated scope, tenant authorization and applicable C3 admission. Any subsequent receipt or learning operation belongs to the original qualified authorities. Transport injection exists for deterministic tests; do not expose it to untrusted callers.

## Official Kraken MCP
Use the original [Kraken CLI and MCP](https://github.com/krakenfx/kraken-cli), pin a reviewed version and artifact digest at deployment. Its account and market services are the initial read-only surface (kraken-mcp -s market,account). Do not enable trade, funding, earn, subaccount or feedback groups for the first qualification. Kraken's account group does not establish funding or coinbase acceptance. CLI streaming is separate from request/response MCP; permanent monitoring is Runtime Supervisor's responsibility. The deterministic REST adapter is a separate restricted integration seam, not a replacement for Kraken's MCP. No official MCP executable or live account session has been tested by this change.

References:
- https://docs.kraken.com/api/docs/rest-api/get-api-key-info
- https://docs.kraken.com/api/docs/rest-api/get-account-balance
- https://docs.kraken.com/api/docs/rest-api/get-ledgers
- https://docs.kraken.com/api/docs/guides/spot-rest-auth/
- https://support.kraken.com/articles/201351896-sending-cryptocurrency-mining-payouts-to-a-kraken-deposit-address

## Acceptance / next binding
1. Review exact head and source tests. Run npm test, npm run lint, npm run validate:headers, npm run build using existing source CI. Tests inject synthetic responses and never mine or access Kraken.
2. Bind actual protected key custody; query-funds and query-ledger only. Verify key permissions with GetApiKeyInfo. Establish unique durable nonce allocation and tenant authorization. No real credentials in GitHub or chat.
3. Qualify official MCP account/market service on a pinned build and compare authenticated readbacks with the account dashboard. No funding required for readback if eligible.
4. Establish durable scheduling and backoff through original Runtime Supervisor; reconcile deposits via exact identifiers and a separately qualified Bitcoin mainnet node. First page is not full history. An ordinary deposit is not proof of a mining reward; distinguish block hash, coinbase txid, vout, maturity/reorg, deposit reference, amount and confirmed account credit.
5. Confirm with Kraken in writing direct mainnet solo coinbase acceptance, active address, full subsidy plus fees, account/business eligibility and limits. Confirm bank settlement ownership. Use original protected Creator approval and independent Veritas before changing production payout. No external pool. No real reward used as a test.
6. Verify independent PRE/POST, receipt custody and eligible learning through existing authorities; qualify unattended monitoring and recovery. Do not report live production until observed.

Rollback: close the draft PR or revert the isolated source additions; no payout migration, deployment or existing source changes are required to undo this candidate.

Status: SOURCE_CANDIDATE. Owner AGENTS.md lookup returned 404; full first-read/production admission remains unestablished. No live account, financial transaction, mining, payout switch, independent Veritas or receipt.
