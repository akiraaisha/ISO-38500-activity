import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const routes = [
  { path: '/login', name: 'login', component: () => import('../views/auth/Login.vue'), meta: { title: 'Sign In', public: true } },
  { path: '/', redirect: '/governance' },

  // Governance
  { path: '/governance', name: 'governance', component: () => import('../views/governance/GovernanceDashboard.vue'), meta: { title: 'Governance Dashboard' } },
  { path: '/governance/kpi/:kpiId', name: 'kpi-detail', component: () => import('../views/governance/KpiDetail.vue'), meta: { title: 'KPI Detail' } },

  // Claims
  { path: '/claims/queue', name: 'claims-queue', component: () => import('../views/claims/ClaimsQueue.vue'), meta: { title: 'Claims Queue' } },
  { path: '/claims/decisions', name: 'claims-decisions', component: () => import('../views/claims/ApprovalWorkflow.vue'), meta: { title: 'Approval Workflow' } },
  { path: '/claims/:id', name: 'claim-detail', component: () => import('../views/claims/ClaimDetail.vue'), meta: { title: 'Claim Detail' } },

  // Members
  { path: '/members/enroll', name: 'member-enroll', component: () => import('../views/members/MemberEnrollment.vue'), meta: { title: 'Member Enrollment' } },
  { path: '/members/:id', name: 'member-detail', component: () => import('../views/members/MemberDashboard.vue'), meta: { title: 'Member Dashboard' } },
  { path: '/members', name: 'members', component: () => import('../views/members/MemberDirectory.vue'), meta: { title: 'Member Directory' } },

  // Providers
  { path: '/providers/portal', name: 'provider-portal', component: () => import('../views/providers/ProviderPortal.vue'), meta: { title: 'Provider Portal' } },
  { path: '/providers/:id', name: 'provider-profile', component: () => import('../views/providers/ProviderProfile.vue'), meta: { title: 'Provider Profile' } },
  { path: '/providers', name: 'providers', component: () => import('../views/providers/ProviderDirectory.vue'), meta: { title: 'Provider Directory' } },

  // Audit
  { path: '/audit/logs', name: 'audit-logs', component: () => import('../views/audit/AuditLogs.vue'), meta: { title: 'Audit Logs' } },

  // Admin
  { path: '/admin/roles', name: 'admin-roles', component: () => import('../views/admin/RoleManagement.vue'), meta: { title: 'Role Management', requiresRoles: ['role-admin'] } },
  { path: '/admin/users', name: 'admin-users', component: () => import('../views/admin/UserDirectory.vue'), meta: { title: 'User Management', requiresRoles: ['role-admin'] } },
  { path: '/admin/org', name: 'admin-org', component: () => import('../views/admin/OrgStructure.vue'), meta: { title: 'Org Structure', requiresRoles: ['role-admin'] } },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Auth guard — redirect to /login if not authenticated
router.beforeEach((to, _from, next) => {
  const { isAuthenticated } = useAuth()

  // Public routes (login) — allow access
  if (to.meta.public) {
    // If already authenticated, redirect away from login
    if (isAuthenticated.value) return next('/')
    return next()
  }

  // All other routes require authentication
  if (!isAuthenticated.value) {
    return next({ name: 'login' })
  }

  // Role-based access control
  const requiredRoles = to.meta.requiresRoles as string[] | undefined
  if (requiredRoles) {
    const { hasRole } = useAuth()
    if (!hasRole(requiredRoles)) {
      // User doesn't have required role — redirect to their home
      const { currentRoles } = useAuth()
      const roleHomeMap: Record<string, string> = {
        'role-admin': '/admin/users',
        'role-supervisor': '/claims/decisions',
        'role-adjudicator': '/claims/queue',
        'role-claims-officer': '/claims/queue',
        'role-auditor': '/audit/logs',
        'role-provider': '/providers/portal',
      }
      const home = currentRoles.value.map(r => r.id).map(id => roleHomeMap[id]).find(Boolean) || '/governance'
      return next(home)
    }
  }

  next()
})

// Update document title
router.afterEach((to) => {
  document.title = `${to.meta.title || 'E-Health'} · E-Health Governance`
})
