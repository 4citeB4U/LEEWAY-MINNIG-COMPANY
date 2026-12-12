/*
LEEWAY HEADER — DO NOT REMOVE
REGION: TOOLING.STANDARDS.VALIDATOR
TAG: LEEWAY.STANDARDS.HEADER.VALIDATOR
5WH:
  WHAT: Automated canonical LeeWay Header compliance validator across all governed source, server, test, and script files
  WHY: Enforce 100% constitutional LEEWAY HEADER — DO NOT REMOVE coverage, dot-notation REGION/TAG, complete 5WH metadata, and PROPRIETARY license discipline with zero unauthorized Apache-2.0 assignments
  WHO: LeeWay Industries — Assigned External Support Contributor
  WHERE: scripts/validate-leeway-headers.mjs
  WHEN: 2026-12-12
  HOW: Recursively scans governed .ts/.tsx/.mjs files, parses the leading block comment against canonical LeeWay Standards rules, and exits non-zero on any missing or nonconforming header
OWNERSHIP: Leonard Lee — The Creator / LeeWay Industries
AGENTS: agent-compliance-veritas, agent-standards-validator
AUTHORITY: Leonard Lee — The Creator / 4citeB4U/LeeWay-Standards
LICENSE: PROPRIETARY
*/

import fs from 'node:fs';
import path from 'node:path';

const WORKSPACE_ROOT = process.cwd();
const GOVERNED_EXTENSIONS = new Set(['.ts', '.tsx', '.mjs']);
const GOVERNED_ROOT_FILES = ['server.ts', 'vite.config.ts'];
const GOVERNED_DIRS = ['server', 'src', 'tests', 'scripts'];

const REGION_PATTERN = /^[A-Z][A-Z0-9]*(\.[A-Z][A-Z0-9]*)*$/;
const TAG_PATTERN = /^[A-Z][A-Z0-9]*(\.[A-Z][A-Z0-9]*){2,}$/;
const REQUIRED_5WH_KEYS = ['WHAT', 'WHY', 'WHO', 'WHERE', 'WHEN', 'HOW'];

function collectGovernedFiles() {
  const files = [];

  for (const rel of GOVERNED_ROOT_FILES) {
    const abs = path.join(WORKSPACE_ROOT, rel);
    if (fs.existsSync(abs)) {
      files.push(rel);
    }
  }

  function walk(dirRel) {
    const dirAbs = path.join(WORKSPACE_ROOT, dirRel);
    if (!fs.existsSync(dirAbs)) return;
    for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
      const childRel = path.posix.join(dirRel.replace(/\\/g, '/'), entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) {
          continue;
        }
        walk(childRel);
      } else if (entry.isFile() && GOVERNED_EXTENSIONS.has(path.extname(entry.name))) {
        files.push(childRel);
      }
    }
  }

  for (const dir of GOVERNED_DIRS) {
    walk(dir);
  }

  return files.sort();
}

export function validateLeewayHeaderInContent(relPath, content) {
  const errors = [];
  const trimmedStart = content.replace(/^\uFEFF/, '');
  const match = trimmedStart.match(/^\/\*([\s\S]*?)\*\//);

  if (!match) {
    return { status: 'MISSING', errors: ['No leading block comment found at top of file.'] };
  }

  const block = match[1];
  const lines = block.split(/\r?\n/).map((line) => line.replace(/^\s*\*\s?/, ''));

  const hasExactMarker = lines.some((line) => line.trim() === 'LEEWAY HEADER — DO NOT REMOVE');
  if (!hasExactMarker) {
    return {
      status: 'MISSING',
      errors: ['Leading block comment is missing exact marker: LEEWAY HEADER — DO NOT REMOVE'],
    };
  }

  const fieldValue = (key) => {
    const rx = new RegExp(`^\\s*${key}\\s*:\\s*(.+?)\\s*$`);
    for (const line of lines) {
      const m = line.match(rx);
      if (m) return m[1].trim();
    }
    return null;
  };

  const region = fieldValue('REGION');
  if (!region) {
    errors.push('Missing REGION field.');
  } else if (!REGION_PATTERN.test(region)) {
    errors.push(`Invalid REGION "${region}" (must be uppercase dot-notation, e.g. UI.OFFICE.EXECUTIVE).`);
  }

  const tag = fieldValue('TAG');
  if (!tag) {
    errors.push('Missing TAG field.');
  } else if (!TAG_PATTERN.test(tag)) {
    errors.push(`Invalid TAG "${tag}" (must be uppercase dot-notation with at least 3 segments).`);
  }

  const has5wh = lines.some((line) => /^\s*5WH\s*:/.test(line));
  if (!has5wh) {
    errors.push('Missing 5WH section.');
  }
  for (const key of REQUIRED_5WH_KEYS) {
    const val = fieldValue(key);
    if (!val || val.length < 3) {
      errors.push(`Missing or empty 5WH.${key} field.`);
    }
  }

  const ownership = fieldValue('OWNERSHIP');
  if (!ownership || !/Leonard Lee|LeeWay Industries/i.test(ownership)) {
    errors.push('Missing or nonconforming OWNERSHIP (must declare Leonard Lee — The Creator / LeeWay Industries).');
  }

  const agents = fieldValue('AGENTS');
  if (!agents) {
    errors.push('Missing AGENTS field.');
  }

  const authority = fieldValue('AUTHORITY');
  if (!authority) {
    errors.push('Missing AUTHORITY field.');
  }

  const license = fieldValue('LICENSE');
  if (!license) {
    errors.push('Missing LICENSE field.');
  } else if (/apache-2\.0/i.test(license)) {
    errors.push('Forbidden unauthorized LICENSE: Apache-2.0 on LeeWay proprietary IP.');
  } else if (license !== 'PROPRIETARY') {
    errors.push(`Nonconforming LICENSE "${license}" (must be PROPRIETARY).`);
  }

  if (errors.length > 0) {
    return { status: 'NONCONFORMING', errors };
  }
  return { status: 'CONFORMING', errors: [] };
}

export function runHeaderValidation() {
  const files = collectGovernedFiles();
  const missing = [];
  const nonconforming = [];
  const conforming = [];

  for (const relPath of files) {
    const content = fs.readFileSync(path.join(WORKSPACE_ROOT, relPath), 'utf8');
    const result = validateLeewayHeaderInContent(relPath, content);
    if (result.status === 'CONFORMING') {
      conforming.push(relPath);
    } else if (result.status === 'MISSING') {
      missing.push({ file: relPath, errors: result.errors });
    } else {
      nonconforming.push({ file: relPath, errors: result.errors });
    }
  }

  return {
    totalFiles: files.length,
    conformingCount: conforming.length,
    missingCount: missing.length,
    nonconformingCount: nonconforming.length,
    missing,
    nonconforming,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runHeaderValidation();
  console.log(
    `[LeeWay Header Validator] Checked ${report.totalFiles} governed files: ` +
      `${report.conformingCount} conforming, ${report.missingCount} missing, ${report.nonconformingCount} nonconforming.`
  );
  if (report.missing.length > 0) {
    console.error('\nMissing canonical LEEWAY HEADER — DO NOT REMOVE:');
    for (const item of report.missing) {
      console.error(`  - ${item.file}: ${item.errors.join(' ')}`);
    }
  }
  if (report.nonconforming.length > 0) {
    console.error('\nNonconforming LEEWAY HEADER — DO NOT REMOVE:');
    for (const item of report.nonconforming) {
      console.error(`  - ${item.file}: ${item.errors.join(' ')}`);
    }
  }
  if (report.missingCount > 0 || report.nonconformingCount > 0) {
    process.exit(1);
  }
}
