/*
LEEWAY HEADER — DO NOT REMOVE
REGION: WORKFORCE.MINING.ROSTER
TAG: LEEWAY.MINING.WORKFORCE.DOSSIER.INDEX
5WH:
  WHAT: Export the complete eight-person Mining Workforce Pilot dossier roster.
  WHY: Provide one auditable roster for tests and occupation-specific training projections.
  WHO: LeeWay Mining Company; identity and action authority remain in the canonical registry and workforce engine.
  WHERE: server/miningWorkforce/employees/index.ts
  WHEN: 2026-12-13
  HOW: Assemble the eight role-specific dossiers without adding identities or operational permissions.
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-director-mining, agent-worker-scheduler, agent-compliance-veritas
AUTHORITY: Existing canonical Mining Workforce Pilot identities only.
LICENSE: PROPRIETARY
*/

import type { MiningWorkforceEmployee } from '../types.ts';
import { miningDirectorDossier } from './agent-director-mining.ts';
import { miningCfoDossier } from './agent-cfo-treasury.ts';
import { miningComplianceDossier } from './agent-compliance-veritas.ts';
import { miningSchedulerDossier } from './agent-worker-scheduler.ts';
import { miningPoolMonitorDossier } from './agent-pool-monitor.ts';
import { miningWalletLedgerDossier } from './agent-wallet-ledger.ts';
import { miningDiagnosticsDossier } from './agent-diagnostics-recovery.ts';
import { miningCommunicationsDossier } from './agent-receipts-comms.ts';

export const MINING_WORKFORCE_EMPLOYEES: readonly MiningWorkforceEmployee[] = Object.freeze([
  miningDirectorDossier,
  miningCfoDossier,
  miningComplianceDossier,
  miningSchedulerDossier,
  miningPoolMonitorDossier,
  miningWalletLedgerDossier,
  miningDiagnosticsDossier,
  miningCommunicationsDossier,
]);

export {
  miningDirectorDossier,
  miningCfoDossier,
  miningComplianceDossier,
  miningSchedulerDossier,
  miningPoolMonitorDossier,
  miningWalletLedgerDossier,
  miningDiagnosticsDossier,
  miningCommunicationsDossier,
};
