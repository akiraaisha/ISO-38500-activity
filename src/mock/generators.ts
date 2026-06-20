/**
 * ⚠ SYNTHETIC DATA — for development/demo only.
 * Mock data generators producing ECharts-ready + Vue-friendly JSON.
 */
import { mulberry32, uniform, normal, categorical } from './prng'
import type { KpiSummary, KpiSeries, Claim, Member, Provider, AuditEvent, Role, User, TreeNode, ApprovalItem } from '../types'

const FIRST = ['Jose', 'Maria', 'Juan', 'Ana', 'Luis', 'Sofia', 'Carlos', 'Liza', 'Ramon', 'Pia']
const LAST = ['Santos', 'Cruz', 'Reyes', 'Lim', 'Bautista', 'Aquino', 'Garcia', 'Mendoza']
const PROVS = ['General Hospital A', 'MedCenter B', 'Clinic C', 'St. Luke Mock', 'University Hosp Mock']
const CLAIM_TYPES = ['Inpatient', 'Outpatient', 'Emergency', 'Maternity', 'Dialysis']
const STATUSES = ['Pending', 'In Review', 'Approved', 'Denied', 'Appealed'] as const
const REGIONS = ['NCR', 'IV-A', 'III', 'VII', 'V', 'VI']
const REASON_CODES = [
  { value: 'not_covered', label: 'Service not covered' },
  { value: 'eligibility', label: 'Member ineligible on service date' },
  { value: 'documentation', label: 'Insufficient documentation' },
  { value: 'duplicate', label: 'Duplicate claim' },
  { value: 'fraud_flag', label: 'Potential fraud — referred' },
]
const PLANS = ['PhilHealth Mock Plus', 'PhilHealth Mock Basic', 'Indigent Program', 'Senior Citizen']
const COVERAGE = ['Active', 'Active', 'Active', 'Active', 'Lapsed', 'Pending'] as const
const SPECS = ['Internal Medicine', 'Cardiology', 'Pediatrics', 'Obstetrics', 'Nephrology', 'Emergency Medicine']
const PROV_STATUS = ['Accredited', 'Accredited', 'Accredited', 'Pending', 'Suspended'] as const

export { REASON_CODES, REGIONS }

// KPI summary
export function genKpiSummary(seed = 42): KpiSummary[] {
  const rng = mulberry32(seed)
  return [
    { id: 'coverage', label: 'Coverage Rate', value: +uniform(rng, 88, 96).toFixed(1), unit: '%', delta: +uniform(rng, -1, 2).toFixed(1), state: 'ok', target: 90 },
    { id: 'claim-tat', label: 'Claim Turnaround Time', value: +uniform(rng, 3.5, 4.8).toFixed(1), unit: 'days', delta: +uniform(rng, -0.5, 0.3).toFixed(1), state: 'breach', target: 3 },
    { id: 'denial', label: 'Denial Rate', value: +uniform(rng, 4.5, 7).toFixed(1), unit: '%', delta: +uniform(rng, -0.3, 0.8).toFixed(1), state: 'breach', target: 4 },
    { id: 'iso-38500', label: 'ISO 38500 Score', value: Math.round(uniform(rng, 75, 90)), unit: '/100', delta: Math.round(uniform(rng, 0, 3)), state: 'ok', target: 80 },
  ]
}

// KPI time series
export function genKpiSeries(kpiId: string, seed = 42, days = 30): KpiSeries {
  const rng = mulberry32(seed)
  const mean = kpiId === 'claim-tat' ? 3.8 : kpiId === 'denial' ? 5.5 : kpiId === 'coverage' ? 92 : 82
  const std = 0.6
  const values = Array.from({ length: days }, (_, i) => +(normal(rng, mean, std) + Math.sin(i / 5) * 0.3).toFixed(2))
  const start = new Date(); start.setDate(start.getDate() - days)
  const dayLabels = values.map((_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d.toISOString().slice(0, 10) })
  const ma7 = values.map((_, i) => +(values.slice(Math.max(0, i - 6), i + 1).reduce((a, b) => a + b, 0) / Math.min(7, i + 1)).toFixed(2))
  const bands = kpiId === 'claim-tat' ? { ok: 3, warn: 4 } : kpiId === 'denial' ? { ok: 4, warn: 5 } : { ok: 80, warn: 60 }
  return { kpiId, days: dayLabels, values, ma7, bands }
}

// Claims
export function genClaims(seed = 7, count = 200): Claim[] {
  const rng = mulberry32(seed)
  return Array.from({ length: count }, () => {
    const created = new Date(Date.now() - Math.floor(rng() * 10) * 86400000)
    const ageDays = +uniform(rng, 0.5, 6).toFixed(1)
    const status = categorical(rng, [...STATUSES])
    return {
      id: 'CLM-' + Math.floor(rng() * 1e7).toString().padStart(7, '0'),
      memberName: `${categorical(rng, FIRST)} ${categorical(rng, LAST)}`,
      nhisId: 'NHIS-MOCK-' + Math.floor(rng() * 9999).toString().padStart(4, '0'),
      provider: categorical(rng, PROVS),
      claimType: categorical(rng, CLAIM_TYPES),
      amount: +uniform(rng, 1000, 50000).toFixed(2),
      status,
      reasonCode: status === 'Denied' ? categorical(rng, REASON_CODES).value : null,
      createdAt: created.toISOString(),
      processedAt: status !== 'Pending' ? new Date(created.getTime() + ageDays * 86400000).toISOString() : null,
      slaDays: 3,
      ageDays: +((Date.now() - created.getTime()) / 86400000).toFixed(1),
      riskScore: +uniform(rng, 0, 1).toFixed(2),
      assignedTo: categorical(rng, ['officer.a@mock', 'officer.b@mock', 'supervisor@mock']),
    }
  })
}

// Members
export function genMembers(seed = 42, count = 200): Member[] {
  const rng = mulberry32(seed)
  return Array.from({ length: count }, () => ({
    id: 'MEM-' + Math.floor(rng() * 1e6).toString().padStart(6, '0'),
    name: `${categorical(rng, FIRST)} ${categorical(rng, LAST)}`,
    nhisId: 'NHIS-MOCK-' + Math.floor(rng() * 9999).toString().padStart(4, '0'),
    plan: categorical(rng, PLANS),
    coverageStatus: categorical(rng, [...COVERAGE]),
    validUntil: new Date(Date.now() + Math.floor(uniform(rng, -30, 365)) * 86400000).toISOString().slice(0, 10),
    dependentCount: Math.floor(uniform(rng, 0, 5)),
    email: `member${Math.floor(rng() * 9999)}@mock.ph`,
    role: 'member',
    lastLogin: new Date(Date.now() - Math.floor(rng() * 30) * 86400000).toISOString(),
    active: rng() > 0.1,
  }))
}

// Providers
export function genProviders(seed = 9, count = 50): Provider[] {
  const rng = mulberry32(seed)
  return Array.from({ length: count }, () => ({
    id: 'PRV-' + Math.floor(rng() * 1e5).toString().padStart(5, '0'),
    name: categorical(rng, PROVS),
    accreditationNo: 'ACC-MOCK-' + Math.floor(rng() * 99999).toString().padStart(5, '0'),
    status: categorical(rng, [...PROV_STATUS]),
    specialties: [categorical(rng, SPECS), categorical(rng, SPECS)].filter((v, i, a) => a.indexOf(v) === i),
    claimVolume: Math.floor(uniform(rng, 50, 2000)),
    patientCount: Math.floor(uniform(rng, 100, 3000)),
    denialRate: +uniform(rng, 2, 12).toFixed(1),
    avgTat: +uniform(rng, 2, 6).toFixed(1),
    email: `provider${Math.floor(rng() * 999)}@mock.ph`,
    role: 'provider',
    lastLogin: new Date(Date.now() - Math.floor(rng() * 14) * 86400000).toISOString(),
    active: rng() > 0.1,
  }))
}

// Audit events
const AUDIT_ACTORS = ['officer.a@mock', 'officer.b@mock', 'supervisor@mock', 'auditor@mock', 'admin@mock', 'member@mock', 'provider@mock']
const AUDIT_ACTIONS = ['login', 'logout', 'view', 'create', 'update', 'delete', 'approve', 'deny', 'export', 'drill-down', 'assign_role', 'revoke_role']
const AUDIT_TARGETS = ['/governance', '/claims/CLM-0123456', '/members/MEM-000123', '/providers/PRV-00001', '/admin/roles/role-1']

export function genAuditEvents(seed = 3, count = 500): AuditEvent[] {
  const rng = mulberry32(seed)
  return Array.from({ length: count }, () => ({
    id: 'AUD-' + Math.floor(rng() * 1e7).toString().padStart(7, '0'),
    actor: categorical(rng, AUDIT_ACTORS),
    action: categorical(rng, AUDIT_ACTIONS),
    target: categorical(rng, AUDIT_TARGETS),
    timestamp: new Date(Date.now() - Math.floor(rng() * 90) * 86400000 - Math.floor(rng() * 86400000)).toISOString(),
    details: { ip: `10.0.${Math.floor(rng() * 255)}.${Math.floor(rng() * 255)}`, userAgent: 'mock-browser' },
  }))
}

// Roles
const RESOURCES = ['Claims', 'Members', 'Providers', 'Audit', 'Governance', 'Admin']
const ACTIONS_PERM = ['View', 'Create', 'Approve', 'Deny', 'Export']

export function genRoles(): Role[] {
  const mk = (perms: Record<string, string[]>) => Object.fromEntries(RESOURCES.map(r => [r, perms[r] || []]))
  return [
    { id: 'role-claims-officer', name: 'Claims Officer', description: 'Triage and adjudicate claims', system: true, userCount: 24,
      permissions: mk({ Claims: ['View', 'Create', 'Approve', 'Deny', 'Export'], Members: ['View'], Providers: ['View'], Audit: ['View'], Governance: ['View'] }) },
    { id: 'role-adjudicator', name: 'Adjudicator', description: 'Decide approve/deny on assigned claims', system: true, userCount: 12,
      permissions: mk({ Claims: ['View', 'Approve', 'Deny'], Members: ['View'], Providers: ['View'], Audit: ['View'] }) },
    { id: 'role-supervisor', name: 'Supervisor', description: 'Batch approve + overrides', system: true, userCount: 5,
      permissions: mk({ Claims: ['View', 'Create', 'Approve', 'Deny', 'Export'], Members: ['View'], Providers: ['View'], Audit: ['View'], Governance: ['View'] }) },
    { id: 'role-auditor', name: 'Auditor', description: 'Read-only audit + export', system: true, userCount: 3,
      permissions: mk({ Claims: ['View'], Members: ['View'], Providers: ['View'], Audit: ['View', 'Export'], Governance: ['View'] }) },
    { id: 'role-admin', name: 'Admin', description: 'Full system administration', system: true, userCount: 2,
      permissions: mk(Object.fromEntries(RESOURCES.map(r => [r, ACTIONS_PERM]))) },
    { id: 'role-provider', name: 'Provider', description: 'Submit claims + view patients', system: true, userCount: 42,
      permissions: mk({ Claims: ['View', 'Create'], Members: ['View'], Providers: ['View'] }) },
  ]
}

// Users — with org-node mapping and role names
export function genUsers(seed = 55, count = 100): User[] {
  const rng = mulberry32(seed)
  const roles = genRoles()
  const leaves = orgLeaves(genOrgTree())
  return Array.from({ length: count }, () => {
    const roleIds = [categorical(rng, roles).id]
    const leaf = categorical(rng, leaves)
    return {
      id: 'USR-' + Math.floor(rng() * 1e6).toString().padStart(6, '0'),
      name: `${categorical(rng, FIRST)} ${categorical(rng, LAST)}`,
      email: `user${Math.floor(rng() * 9999)}@mock.ph`,
      roles: roleIds,
      roleNames: roleIds.map(id => roles.find(r => r.id === id)?.name || id),
      orgNodeId: leaf.id,
      orgNodePath: leaf.path,
      status: categorical(rng, ['Active', 'Active', 'Active', 'Inactive']) as 'Active' | 'Inactive',
      lastLogin: new Date(Date.now() - Math.floor(rng() * 30) * 86400000).toISOString(),
    }
  })
}

// Mock auth users — known credentials for demo/login
const MOCK_AUTH_USERS: { email: string; name: string; roleIds: string[]; orgNodeId: string }[] = [
  { email: 'admin@mock', name: 'Alice Bautista', roleIds: ['role-admin'], orgNodeId: 'org-doh' },
  { email: 'supervisor@mock', name: 'Maria Cruz', roleIds: ['role-supervisor'], orgNodeId: 'org-region-1' },
  { email: 'officer.a@mock', name: 'Jose Santos', roleIds: ['role-claims-officer'], orgNodeId: 'org-region-1-b1' },
  { email: 'officer.b@mock', name: 'Ramon Mendoza', roleIds: ['role-claims-officer'], orgNodeId: 'org-region-3-b1' },
  { email: 'auditor@mock', name: 'Liza Lim', roleIds: ['role-auditor'], orgNodeId: 'org-doh' },
  { email: 'provider@mock', name: 'Carlos Garcia', roleIds: ['role-provider'], orgNodeId: 'org-credentialing' },
]

export { MOCK_AUTH_USERS }

/** Returns a mock auth user by email (for login) — password is always "demo" in mock mode */
export function getMockAuthUser(email: string): { email: string; name: string; roleIds: string[]; orgNodeId: string } | null {
  return MOCK_AUTH_USERS.find(u => u.email === email) || null
}

/** Role-based home route mapping */
export function roleHomeRoute(roleIds: string[]): string {
  const map: Record<string, string> = {
    'role-admin': '/admin/users',
    'role-supervisor': '/claims/decisions',
    'role-adjudicator': '/claims/queue',
    'role-claims-officer': '/claims/queue',
    'role-auditor': '/audit/logs',
    'role-provider': '/providers/portal',
  }
  return roleIds.map(r => map[r]).find(Boolean) || '/governance'
}

// Pending approvals — for the Approval Workflow queue
export function genPendingApprovals(seed = 11, count = 12, assignee = 'officer.a@mock'): ApprovalItem[] {
  const rng = mulberry32(seed)
  return Array.from({ length: count }, () => {
    const created = new Date(Date.now() - Math.floor(rng() * 10) * 86400000)
    const slaDays = 3
    const ageDays = +((Date.now() - created.getTime()) / 86400000).toFixed(1)
    const amount = +uniform(rng, 1000, 50000).toFixed(2)
    return {
      id: 'APR-' + Math.floor(rng() * 1e6).toString().padStart(6, '0'),
      claimId: 'CLM-' + Math.floor(rng() * 1e7).toString().padStart(7, '0'),
      memberName: `${categorical(rng, FIRST)} ${categorical(rng, LAST)}`,
      amount,
      riskScore: +uniform(rng, 0, 1).toFixed(2),
      ageDays,
      slaDays,
      submittedAt: created.toISOString(),
      assignedTo: assignee,
      reasonEligible: amount > 25000 ? ['high_value'] : [],
    }
  })
}

// Org tree — Department → Division → Region → Branch
const ORG_BRANCHES: Record<string, string[]> = {
  'NCR Region': ['Quezon City Branch 1', 'Quezon City Branch 2', 'Manila Central', 'Makati Branch'],
  'IV-A Region': ['Calamba Branch', 'Tagaytay Branch', 'Batangas Branch'],
  'VII Region': ['Cebu City Branch 1', 'Cebu City Branch 2', 'Mandaue Branch'],
  'III Region': ['Angeles Branch', 'Olongapo Branch'],
}

export function genOrgTree(): TreeNode[] {
  const mk = (id: string, parentId: string | null, name: string, roleCount: number, userCount: number, children?: TreeNode[]): TreeNode => ({
    id, parentId, name, roleCount, userCount, children,
  })
  const divisions = [
    mk('org-claims', 'org-doh', 'Claims Division', 24, 24, [
      mk('org-adjudication', 'org-claims', 'Adjudication', 12, 12),
      mk('org-appeals', 'org-claims', 'Appeals', 8, 8),
    ]),
    mk('org-member', 'org-doh', 'Member Services', 18, 18, [
      mk('org-enrollment', 'org-member', 'Enrollment', 10, 10),
      mk('org-support', 'org-member', 'Support', 8, 8),
    ]),
    mk('org-provider', 'org-doh', 'Provider Management', 12, 12, [
      mk('org-credentialing', 'org-provider', 'Credentialing', 12, 12),
    ]),
  ]
  const regions = Object.entries(ORG_BRANCHES).map(([region, brs], i) => {
    const regionId = 'org-region-' + (i + 1)
    const branchNodes = brs.map((b, j) => mk(`${regionId}-b${j + 1}`, regionId, b, 3 + Math.floor(Math.random() * 6), 5 + Math.floor(Math.random() * 12)))
    return mk(regionId, 'org-doh', region, 4 + Math.floor(Math.random() * 6), branchNodes.reduce((s, n) => s + (n.userCount || 0), 0), branchNodes)
  })
  return [mk('org-doh', null, 'Department of Health (mock)', 88,
    divisions.reduce((s, d) => s + (d.userCount || 0), 0) + regions.reduce((s, r) => s + (r.userCount || 0), 0),
    [...divisions, ...regions])]
}

/** Flattens the tree to leaf nodes (branches) with a human-readable path — for user-org mapping */
export function orgLeaves(nodes: TreeNode[], path: string[] = []): { id: string; path: string }[] {
  const out: { id: string; path: string }[] = []
  for (const n of nodes) {
    const p = [...path, n.name]
    if (!n.children?.length) out.push({ id: n.id, path: p.join(' / ') })
    else out.push(...orgLeaves(n.children, p))
  }
  return out
}

/** Find a node by id in the tree */
export function findNode(nodes: TreeNode[], id: string): TreeNode | null {
  for (const n of nodes) {
    if (n.id === id) return n
    if (n.children) { const f = findNode(n.children, id); if (f) return f }
  }
  return null
}

// ECharts transforms
export function groupByDay(claims: Claim[]): { days: string[]; values: number[] } {
  const m = new Map<string, number[]>()
  for (const c of claims) {
    const day = c.createdAt.slice(0, 10)
    if (!m.has(day)) m.set(day, [])
    m.get(day)!.push(c.ageDays)
  }
  const days = [...m.keys()].sort()
  const values = days.map(d => +(m.get(d)!.reduce((a, b) => a + b, 0) / m.get(d)!.length).toFixed(2))
  return { days, values }
}

export function groupByDayStatus(claims: Claim[]): { days: string[]; series: { name: string; data: number[] }[] } {
  const map = new Map<string, Record<string, number>>()
  for (const c of claims) {
    const day = c.createdAt.slice(0, 10)
    if (!map.has(day)) map.set(day, {})
    const d = map.get(day)!
    d[c.status] = (d[c.status] || 0) + 1
  }
  const days = [...map.keys()].sort()
  const statuses = ['Approved', 'Pending', 'Denied', 'In Review']
  const series = statuses.map(s => ({ name: s, data: days.map(d => map.get(d)![s] || 0) }))
  return { days, series }
}
