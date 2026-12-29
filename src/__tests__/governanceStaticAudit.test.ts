import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SRC_ROOT = path.join(REPO_ROOT, 'src');
const SQL_PATH = path.join(REPO_ROOT, 'supabase_rls_governance.sql');
const MIGRATION_PATH = path.join(
  REPO_ROOT,
  'supabase',
  'migrations',
  '20261229000000_finserv_rls_governance.sql'
);

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue;
      results.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

describe('Automated FinServ AppSec & Postgres RLS CI Governance Gate', () => {
  const sql = fs.readFileSync(SQL_PATH, 'utf-8');
  const migrationSql = fs.readFileSync(MIGRATION_PATH, 'utf-8');

  it('keeps root supabase_rls_governance.sql byte-identical to supabase/migrations copy', () => {
    expect(migrationSql).toBe(sql);
  });

  it('enables AND forces Row-Level Security on every created public table', () => {
    const tableMatches = [...sql.matchAll(/create\s+table\s+public\.([a-z0-9_]+)/gi)];
    expect(tableMatches.length).toBeGreaterThanOrEqual(5);

    for (const match of tableMatches) {
      const table = match[1];
      expect(
        sql.toLowerCase(),
        `Missing ENABLE ROW LEVEL SECURITY on public.${table}`
      ).toContain(`alter table public.${table} enable row level security;`);
      expect(
        sql.toLowerCase(),
        `Missing FORCE ROW LEVEL SECURITY on public.${table}`
      ).toContain(`alter table public.${table} force row level security;`);
    }
  });

  it('rejects overly permissive USING (true) or WITH CHECK (true) RLS policies', () => {
    expect(sql).not.toMatch(/using\s*\(\s*true\s*\)/i);
    expect(sql).not.toMatch(/with\s+check\s*\(\s*true\s*\)/i);
  });

  it('pins SET search_path = public on every SECURITY DEFINER function', () => {
    const fnBlocks = sql.split(/create\s+or\s+replace\s+function/i).slice(1);
    const secDefinerBlocks = fnBlocks.filter((b) => /security\s+definer/i.test(b));
    expect(secDefinerBlocks.length).toBeGreaterThanOrEqual(2);

    for (const block of secDefinerBlocks) {
      expect(block).toMatch(/set\s+search_path\s*=\s*public/i);
    }
  });

  it('enforces append-only immutability on public.audit_logs (no UPDATE/DELETE policies + trigger)', () => {
    expect(sql).not.toMatch(/on\s+public\.audit_logs\s+for\s+(update|delete|all)/i);
    expect(sql).toMatch(/before\s+update\s+or\s+delete\s+on\s+public\.audit_logs/i);
    expect(sql).toMatch(/raise\s+exception/i);
  });

  it('verifies frontend src/ contains zero leaked secrets, service-role keys, or VITE_ secret vars', () => {
    const files = collectSourceFiles(SRC_ROOT);
    expect(files.length).toBeGreaterThan(0);

    const forbiddenPatterns: Array<{ name: string; regex: RegExp }> = [
      {
        name: 'Client-side SUPABASE_SERVICE_ROLE_KEY access or assignment',
        regex: /(import\.meta\.env|process\.env)\.[A-Z0-9_]*SERVICE_ROLE|SUPABASE_SERVICE_ROLE_KEY\s*[:=]/,
      },
      {
        name: 'Client-side VITE_* secret/private-key env reference',
        regex: /import\.meta\.env\.VITE_[A-Z0-9_]*(SECRET|PRIVATE_KEY|SERVICE_ROLE|API_KEY)/,
      },
      {
        name: 'Hardcoded OpenAI/Anthropic API key literal',
        regex: /\bsk-(proj-|ant-)[A-Za-z0-9_-]{16,}/,
      },
      {
        name: 'Hardcoded Supabase/JWT bearer token literal',
        regex: /\beyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{10,}/,
      },
      {
        name: 'Raw SQL string interpolation',
        regex: /\bSELECT\s+\*\s+FROM\s+[a-z_]+\s+WHERE\s+[^`]*\$\{/i,
      },
    ];

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      for (const rule of forbiddenPatterns) {
        expect(content, `${rule.name} found in ${path.relative(REPO_ROOT, file)}`).not.toMatch(
          rule.regex
        );
      }
    }
  });
});
