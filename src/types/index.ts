// Domain types — all data is synthetic/mock

export type ClaimStatus = 'Pending' | 'In Review' | 'Approved' | 'Denied' | 'Appealed'
export type CoverageStatus = 'Active' | 'Lapsed' | 'Pending'
export type ProviderStatus = 'Accredited' | 'Pending' | 'Suspended'
export type ThresholdState = 'ok' | 'warn' | 'breach'

export interface KpiSummary {
  id: string
  label: string
  value: number
  unit: string
  delta: number
  state: ThresholdState
  target: number
}

export interface Claim {
  id: string
  memberName: string
  nhisId: string
  provider: string
  claimType: string
  amount: number
  status: ClaimStatus
  reasonCode: string | null
  createdAt: string
  processedAt: string | null
  slaDays: number
  ageDays: number
  riskScore: number
  assignedTo: string
}

export interface Member {
  id: string
  name: string
  nhisId: string
  plan: string
  coverageStatus: CoverageStatus
  validUntil: string
  dependentCount: number
  email: string
  role: string
  lastLogin: string
  active: boolean
}

export interface Provider {
  id: string
  name: string
  accreditationNo: string
  status: ProviderStatus
  specialties: string[]
  claimVolume: number
  patientCount: number
  denialRate: number
  avgTat: number
  email: string
  role: string
  lastLogin: string
  active: boolean
}

export interface AuditEvent {
  id: string
  actor: string
  action: string
  target: string
  timestamp: string
  details: Record<string, unknown>
}

export interface Role {
  id: string
  name: string
  description: string
  system: boolean
  userCount: number
  permissions: Record<string, string[]>
}

export interface User {
  id: string
  name: string
  email: string
  roles: string[]
  roleNames?: string[]
  orgNodeId?: string
  orgNodePath?: string
  status: 'Active' | 'Inactive'
  lastLogin: string
}

export interface TreeNode {
  id: string
  parentId: string | null
  name: string
  roleCount: number
  userCount?: number
  children?: TreeNode[]
}

export interface AuthSession {
  user: User
  roles: Role[]
  token: string
  expiresAt: string
  homeRoute: string
}

export interface ApprovalItem {
  id: string
  claimId: string
  memberName: string
  amount: number
  riskScore: number
  ageDays: number
  slaDays: number
  submittedAt: string
  assignedTo: string
  reasonEligible: string[]
}

export interface KpiSeries {
  kpiId: string
  days: string[]
  values: number[]
  ma7: number[]
  bands: { ok: number; warn: number }
}
