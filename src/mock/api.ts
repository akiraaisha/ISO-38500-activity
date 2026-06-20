/**
 * Mock API service layer — simulates backend endpoints with in-memory data.
 * ⚠ SYNTHETIC DATA — replace with secure authenticated backend before production.
 */
import { genKpiSummary, genKpiSeries, genClaims, genMembers, genProviders, genAuditEvents, genRoles, genUsers, genOrgTree, genPendingApprovals, getMockAuthUser, roleHomeRoute } from './generators'
import type { KpiSummary, KpiSeries, Claim, Member, Provider, AuditEvent, Role, User, TreeNode, AuthSession, ApprovalItem } from '../types'

function delay<T>(data: T, ms = 200): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(data), ms))
}

function paginate<T>(items: T[], page = 1, size = 20): { items: T[]; page: number; size: number; total: number } {
  const start = (page - 1) * size
  return { items: items.slice(start, start + size), page, size, total: items.length }
}

function auditId() { return 'AUD-' + Date.now() }

// In-memory stores (seeded once)
const claimsStore = genClaims(7, 500)
const membersStore = genMembers(42, 200)
const providersStore = genProviders(9, 50)
const auditStore = genAuditEvents(3, 500)
const rolesStore = genRoles()
const usersStore = genUsers(55, 100)
const orgTreeStore = genOrgTree()
const approvalsStore = genPendingApprovals(11, 12)

// In-memory OTP store — maps email → { code, expiresAt }
const otpStore = new Map<string, { code: string; expiresAt: number }>()

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export const mockApi = {
  // KPIs
  getKpis: (): Promise<KpiSummary[]> => delay(genKpiSummary()),
  getKpiSeries: (kpiId: string): Promise<KpiSeries> => delay(genKpiSeries(kpiId)),

  // Claims
  getClaims: (params: { status?: string; page?: number; size?: number; sort?: string } = {}): Promise<{ items: Claim[]; page: number; size: number; total: number }> => {
    let items = [...claimsStore]
    if (params.status && params.status !== 'All') items = items.filter(c => c.status === params.status)
    if (params.sort) {
      const [key, dir] = params.sort.startsWith('-') ? [params.sort.slice(1), 'desc'] : [params.sort, 'asc']
      items.sort((a, b) => { const av = (a as any)[key], bv = (b as any)[key]; return dir === 'asc' ? av - bv : bv - av })
    }
    return delay(paginate(items, params.page, params.size))
  },
  getClaim: (id: string): Promise<Claim | undefined> => delay(claimsStore.find(c => c.id === id)),
  approveClaim: (id: string, _comment?: string): Promise<{ id: string; status: string; auditId: string }> =>
    delay({ id, status: 'Approved', auditId: auditId() }),
  denyClaim: (id: string, reasonCode: string, _comment?: string): Promise<{ id: string; status: string; reasonCode: string; appealEligible: boolean }> =>
    delay({ id, status: 'Denied', reasonCode, appealEligible: true }),
  batchApprove: (ids: string[]): Promise<{ processed: number; approved: number; errors: string[] }> =>
    delay({ processed: ids.length, approved: ids.length, errors: [] }),

  // Members
  getMembers: (params: { page?: number; size?: number } = {}): Promise<{ items: Member[]; page: number; size: number; total: number }> =>
    delay(paginate(membersStore, params.page, params.size)),
  getMember: (id: string): Promise<Member | undefined> => delay(membersStore.find(m => m.id === id)),

  // Providers
  getProviders: (params: { status?: string; page?: number; size?: number } = {}): Promise<{ items: Provider[]; page: number; size: number; total: number }> => {
    let items = [...providersStore]
    if (params.status && params.status !== 'All') items = items.filter(p => p.status === params.status)
    return delay(paginate(items, params.page, params.size))
  },
  getProvider: (id: string): Promise<Provider | undefined> => delay(providersStore.find(p => p.id === id)),

  // Audit
  getAuditEvents: (params: { actor?: string; action?: string; page?: number; size?: number } = {}): Promise<{ items: AuditEvent[]; page: number; size: number; total: number }> => {
    let items = [...auditStore]
    if (params.actor) items = items.filter(e => e.actor.includes(params.actor!))
    if (params.action && params.action !== 'All') items = items.filter(e => e.action === params.action)
    items.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    return delay(paginate(items, params.page, params.size))
  },

  // Roles
  getRoles: (): Promise<Role[]> => delay([...rolesStore]),
  updateRolePermissions: (roleId: string, permissions: Record<string, string[]>): Promise<{ id: string; auditId: string }> => {
    const role = rolesStore.find(r => r.id === roleId)
    if (role) role.permissions = permissions
    return delay({ id: roleId, auditId: auditId() })
  },
  createRole: (name: string, description: string): Promise<Role> => {
    const role: Role = { id: 'role-custom-' + Date.now(), name, description, system: false, userCount: 0, permissions: {} }
    rolesStore.push(role)
    return delay(role)
  },
  deleteRole: (roleId: string): Promise<{ id: string; auditId: string }> => {
    const i = rolesStore.findIndex(r => r.id === roleId)
    if (i >= 0 && !rolesStore[i].system) rolesStore.splice(i, 1)
    return delay({ id: roleId, auditId: auditId() })
  },

  // Users
  getUsers: (params: { search?: string; role?: string; status?: string; page?: number; size?: number } = {}): Promise<{ items: User[]; page: number; size: number; total: number }> => {
    let items = [...usersStore]
    if (params.search) items = items.filter(u => u.name.toLowerCase().includes(params.search!.toLowerCase()) || u.email.toLowerCase().includes(params.search!.toLowerCase()))
    if (params.role) items = items.filter(u => u.roles.includes(params.role!))
    if (params.status && params.status !== 'All') items = items.filter(u => u.status === params.status)
    return delay(paginate(items, params.page, params.size))
  },
  updateUser: (id: string, updates: { roleIds?: string[]; orgNodeId?: string; status?: 'Active' | 'Inactive' }): Promise<{ userId: string; auditId: string }> => {
    const user = usersStore.find(u => u.id === id)
    if (user) {
      if (updates.roleIds) { user.roles = updates.roleIds; user.roleNames = updates.roleIds.map(id => rolesStore.find(r => r.id === id)?.name || id) }
      if (updates.orgNodeId) user.orgNodeId = updates.orgNodeId
      if (updates.status) user.status = updates.status
    }
    return delay({ userId: id, auditId: auditId() })
  },
  createUser: (data: { name: string; email: string; roleIds: string[]; orgNodeId: string }): Promise<User> => {
    const user: User = {
      id: 'USR-' + Math.floor(Math.random() * 1e6).toString().padStart(6, '0'),
      name: data.name, email: data.email, roles: data.roleIds,
      roleNames: data.roleIds.map(id => rolesStore.find(r => r.id === id)?.name || id),
      orgNodeId: data.orgNodeId, status: 'Active', lastLogin: new Date().toISOString(),
    }
    usersStore.push(user)
    return delay(user)
  },

  // Org tree
  getOrgTree: (): Promise<TreeNode[]> => delay(JSON.parse(JSON.stringify(orgTreeStore))),

  // Auth
  login: (email: string, _password: string): Promise<{ challenge: string; otp: string }> => {
    if (!email) return Promise.reject(new Error('Email required'))
    const authUser = getMockAuthUser(email)
    if (!authUser) return Promise.reject(new Error('Account not found'))
    const code = generateOtp()
    otpStore.set(email, { code, expiresAt: Date.now() + 5 * 60_000 })
    return delay({ challenge: 'mock-mfa-' + Date.now(), otp: code })
  },
  verifyMfa: (email: string, otp: string): Promise<AuthSession> => {
    const authUser = getMockAuthUser(email)
    if (!authUser) return Promise.reject(new Error('Invalid session'))
    const stored = otpStore.get(email)
    if (!stored) return Promise.reject(new Error('No active MFA challenge — please sign in again'))
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(email)
      return Promise.reject(new Error('MFA code expired — please sign in again'))
    }
    if (otp !== stored.code) return Promise.reject(new Error('Incorrect MFA code'))
    otpStore.delete(email)
    const roles = rolesStore.filter(r => authUser.roleIds.includes(r.id))
    const user: User = {
      id: 'USR-' + Math.floor(Math.random() * 1e6).toString().padStart(6, '0'),
      name: authUser.name, email: authUser.email, roles: authUser.roleIds,
      roleNames: roles.map(r => r.name), orgNodeId: authUser.orgNodeId,
      status: 'Active', lastLogin: new Date().toISOString(),
    }
    return delay({
      user, roles, token: 'mock-session-' + Date.now(),
      expiresAt: new Date(Date.now() + 8 * 3600000).toISOString(),
      homeRoute: roleHomeRoute(authUser.roleIds),
    })
  },

  // Pending approvals
  getPendingApprovals: (params: { queue?: string; page?: number; size?: number } = {}): Promise<{ items: ApprovalItem[]; page: number; size: number; total: number }> => {
    return delay(paginate([...approvalsStore], params.page, params.size))
  },
  decideApproval: (id: string, decision: 'approve' | 'deny' | 'return', _comment?: string, _reasonCode?: string): Promise<{ id: string; status: string; auditId: string }> => {
    const idx = approvalsStore.findIndex(a => a.id === id)
    if (idx >= 0) approvalsStore.splice(idx, 1)
    const status = decision === 'approve' ? 'Approved' : decision === 'deny' ? 'Denied' : 'Returned'
    return delay({ id, status, auditId: auditId() })
  },
  batchApproveApprovals: (ids: string[]): Promise<{ processed: number; approved: number; errors: string[]; auditIds: string[] }> => {
    const auditIds: string[] = []
    for (const id of ids) {
      const idx = approvalsStore.findIndex(a => a.id === id)
      if (idx >= 0) approvalsStore.splice(idx, 1)
      auditIds.push(auditId())
    }
    return delay({ processed: ids.length, approved: ids.length, errors: [], auditIds })
  },
}
