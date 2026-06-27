<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../../composables/useAuth'

const router = useRouter()
const { login, verifyMfa, loading, error, clearError, mfaCode, clearMfaCode } = useAuth()

const email = ref('officer.a@mock')
const password = ref('demo')
const otp = ref('')
const step = ref<'password' | 'mfa'>('password')
const otpInput = ref<HTMLInputElement>()

const mockAccounts = [
  { email: 'admin@mock', label: 'Admin' },
  { email: 'supervisor@mock', label: 'Supervisor' },
  { email: 'officer.a@mock', label: 'Claims Officer' },
  { email: 'auditor@mock', label: 'Auditor' },
  { email: 'provider@mock', label: 'Provider' },
]

async function submitPassword() {
  clearError()
  try {
    await login(email.value, password.value)
    step.value = 'mfa'
    // Auto-fill the generated OTP code in mock mode
    otp.value = mfaCode.value
    await nextTick()
    otpInput.value?.focus()
  } catch { /* error is set in composable */ }
}

async function submitMfa() {
  clearError()
  try {
    const session = await verifyMfa(otp.value)
    clearMfaCode()
    router.replace(session.homeRoute)
  } catch { /* error is set in composable */ }
}

function fillAccount(e: string) {
  email.value = e
  step.value = 'password'
  otp.value = ''
  clearError()
  clearMfaCode()
}

function backToPassword() {
  step.value = 'password'
  otp.value = ''
  clearError()
  clearMfaCode()
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 p-4">
    <div class="w-full max-w-md">
      <!-- Logo + title -->
      <div class="mb-6 text-center">
        <div class="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-accent text-white shadow-lg">
          <span class="text-2xl font-bold">E</span>
        </div>
        <h1 class="text-lg font-semibold text-base">E-Health Governance</h1>
        <p class="text-sm text-muted">Sign in to your account</p>
      </div>

      <!-- Login card -->
      <form
        class="rounded-xl border border-border bg-surface p-6 shadow-lg"
        @submit.prevent="step === 'password' ? submitPassword() : submitMfa()"
      >
        <!-- Step 1: Password -->
        <div v-if="step === 'password'" class="space-y-4">
          <label class="block text-sm">
            <span class="mb-1 block font-medium text-slate-700">Email</span>
            <input
              type="email"
              required
              v-model="email"
              autocomplete="username"
              class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            />
          </label>

          <label class="block text-sm">
            <span class="mb-1 block font-medium text-slate-700">Password</span>
            <input
              type="password"
              required
              v-model="password"
              autocomplete="current-password"
              class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            />
          </label>

          <button
            type="submit"
            :disabled="loading"
            class="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {{ loading ? 'Signing in…' : 'Sign in' }}
          </button>
        </div>

        <!-- Step 2: MFA -->
        <div v-else class="space-y-4">
          <div class="flex items-center gap-2 text-sm text-muted">
            <button type="button" class="text-accent underline" @click="backToPassword">← Back</button>
            <span>Step 2 of 2</span>
          </div>

          <p class="text-sm text-slate-700">Enter the 6-digit verification code sent to your device.</p>

          <!-- Mock mode: show the generated OTP code -->
          <div v-if="mfaCode" class="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-center">
            <p class="text-xs text-muted">Mock OTP Code (Auto-Filled):</p>
            <p class="font-mono text-lg font-bold tracking-[0.3em] text-accent">{{ mfaCode }}</p>
          </div>

          <input
            ref="otpInput"
            type="text"
            inputmode="numeric"
            autocomplete="one-time-code"
            pattern="\d{6}"
            maxlength="6"
            v-model="otp"
            aria-label="MFA code"
            placeholder="000000"
            class="block w-full rounded-lg border border-slate-300 px-3 py-3 text-center text-2xl tracking-[0.5em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          />

          <button
            type="submit"
            :disabled="loading || otp.length < 6"
            class="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {{ loading ? 'Verifying…' : 'Verify' }}
          </button>

          <p class="text-center text-xs text-muted">
            <button type="button" class="text-accent underline">Resend code</button>
            · Code expires in 5 minutes
          </p>
        </div>

        <!-- Error -->
        <p v-if="error" role="alert" class="mt-4 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {{ error }}
        </p>
      </form>

      <!-- Mock account picker -->
      <div class="mt-4 rounded-lg border border-border bg-slate-50 p-3 max-h-48 overflow-y-auto overflow-x-auto mx-[-0.75rem] w-[calc(100%+1.5rem)]">
        <p class="mb-2 text-xs font-medium text-muted">Demo Acounts (click to fill):</p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="acc in mockAccounts"
            :key="acc.email"
            type="button"
            class="rounded-full border border-border bg-surface px-3 py-1 text-xs text-slate-700 transition hover:border-accent hover:text-accent whitespace-nowrap"
            @click="fillAccount(acc.email)"
          >
            {{ acc.label }}
          </button>
        </div>
        <p class="mt-2 text-xs text-muted text-center font-bold">Password: <code class="rounded bg-slate-200 px-1">demo</code> · OTP Code is generated automatically.</p>
      </div>

      <p class="mt-4 text-center text-xs text-muted">● Mock Environment — no real PHI is used.</p>
    </div>
  </div>
</template>
