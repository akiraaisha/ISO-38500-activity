/**
 * useAuth — singleton composable for authentication state.
 * ⠿ Mock mode: any password works; MFA accepts any 6-digit code.
 * ⠿ Session persisted to sessionStorage (cleared on tab close).
 * ⠿ In production, use secure HttpOnly cookies + server-side session.
 */
import { ref, computed, readonly } from 'vue'
import { mockApi } from '../mock/api'
import type { Role, AuthSession } from '../types'

const STORAGE_KEY = 'ehealth-auth-session'

const session = ref<AuthSession | null>(loadSession())
const loading = ref(false)
const error = ref('')
const mfaCode = ref('')  // generated OTP code shown to user in mock mode

function loadSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function saveSession(s: AuthSession | null) {
  if (s) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s))
  else sessionStorage.removeItem(STORAGE_KEY)
}

const currentUser = computed(() => session.value?.user ?? null)
const currentRoles = computed<Role[]>(() => session.value?.roles ?? [])
const isAuthenticated = computed(() => !!session.value)

/** Flat set of "<Resource>.<Action>" permissions from all roles */
const permissions = computed<Set<string>>(() => {
  const set = new Set<string>()
  for (const role of currentRoles.value) {
    for (const [resource, actions] of Object.entries(role.permissions)) {
      for (const action of actions) set.add(`${resource}.${action}`)
    }
  }
  return set
})

/** Check if user has a specific permission like "Claims.Approve" */
function can(permission: string): boolean {
  return permissions.value.has(permission)
}

/** Check if user has any of the given role ids */
function hasRole(roleIds: string[]): boolean {
  return roleIds.some(id => currentUser.value?.roles.includes(id))
}

/** Login step 1: password */
async function login(email: string, password: string): Promise<void> {
  error.value = ''
  loading.value = true
  try {
    const res = await mockApi.login(email, password)
    mfaCode.value = res.otp
    sessionStorage.setItem('ehealth-login-email', email)
  } catch (e: any) {
    error.value = e.message || 'Login failed'
    throw e
  } finally { loading.value = false }
}

/** Login step 2: MFA verification */
async function verifyMfa(otp: string): Promise<AuthSession> {
  error.value = ''
  loading.value = true
  try {
    const email = sessionStorage.getItem('ehealth-login-email') || 'officer.a@mock'
    const s = await mockApi.verifyMfa(email, otp)
    session.value = s
    saveSession(s)
    return s
  } catch (e: any) {
    error.value = e.message || 'MFA verification failed'
    throw e
  } finally { loading.value = false }
}

/** Logout — clear session */
function logout() {
  session.value = null
  saveSession(null)
  sessionStorage.removeItem('ehealth-login-email')
}

/** Clear error */
function clearError() { error.value = '' }

/** Clear MFA code (e.g. when navigating back to password step) */
function clearMfaCode() { mfaCode.value = '' }

export function useAuth() {
  return {
    session: readonly(session),
    currentUser,
    currentRoles,
    isAuthenticated,
    permissions,
    loading: readonly(loading),
    error: readonly(error),
    mfaCode: readonly(mfaCode),
    login,
    verifyMfa,
    logout,
    can,
    hasRole,
    clearError,
    clearMfaCode,
  }
}
