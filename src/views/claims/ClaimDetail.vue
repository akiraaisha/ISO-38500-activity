<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { Claim } from '../../types'
import DecisionPanel from '../../components/DecisionPanel.vue'
import ClaimTimeline from '../../components/ClaimTimeline.vue'

const route = useRoute()
const router = useRouter()
const claim = ref<Claim | null>(null)
const loading = ref(true)
const toast = ref('')

const timeline = ref([
  { id: 'EV1', action: 'Claim Submitted', actor: 'System', target: String(route.params.id), timestamp: new Date(Date.now() - 86400000 * 3).toISOString(), details: 'Auto-imported from provider portal' },
  { id: 'EV2', action: 'Assigned to Reviewer', actor: 'Queue Manager', target: String(route.params.id), timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 'EV3', action: 'In Review', actor: 'Claims Officer', target: String(route.params.id), timestamp: new Date(Date.now() - 86400000).toISOString() },
])

async function onDecide(payload: { decision: 'approve'|'deny'; reasonCode?: string; comment?: string }) {
  const id = String(route.params.id)
  if (payload.decision === 'approve') await mockApi.approveClaim(id, payload.comment)
  else await mockApi.denyClaim(id, payload.reasonCode || 'Other', payload.comment)
  toast.value = `Claim ${payload.decision}d — audit entry created`
  setTimeout(() => router.push('/claims/queue'), 1500)
}

onMounted(async () => {
  claim.value = await mockApi.getClaim(String(route.params.id)) || null
  loading.value = false
})
</script>

<template>
  <div class="space-y-4">
    <button class="text-sm text-accent" @click="router.back()">← Back to Queue</button>
    <h1 class="text-xl font-bold text-base">Claim Detail</h1>

    <div v-if="loading" class="h-40 animate-pulse rounded bg-slate-100" />
    <div v-else-if="claim" class="grid gap-4 lg:grid-cols-3">
      <section class="lg:col-span-2 space-y-3 rounded-lg border border-border bg-surface p-4 shadow-sm">
        <h2 class="text-sm font-semibold text-base">Claim {{ claim.id }}</h2>
        <dl class="grid grid-cols-2 gap-2 text-sm">
          <div><dt class="text-muted">Member</dt><dd>{{ claim.memberName }}</dd></div>
          <div><dt class="text-muted">NHIS ID</dt><dd class="font-mono">{{ claim.nhisId }}</dd></div>
          <div><dt class="text-muted">Provider</dt><dd>{{ claim.provider }}</dd></div>
          <div><dt class="text-muted">Type</dt><dd>{{ claim.claimType }}</dd></div>
          <div><dt class="text-muted">Amount</dt><dd>₱{{ claim.amount.toLocaleString() }}</dd></div>
          <div><dt class="text-muted">Status</dt><dd>{{ claim.status }}</dd></div>
          <div><dt class="text-muted">Created</dt><dd>{{ new Date(claim.createdAt).toLocaleDateString() }}</dd></div>
          <div><dt class="text-muted">SLA Days</dt><dd>{{ claim.slaDays }}</dd></div>
          <div><dt class="text-muted">Age (days)</dt><dd :class="claim.ageDays > claim.slaDays ? 'text-danger' : ''">{{ claim.ageDays }}</dd></div>
          <div><dt class="text-muted">Risk Score</dt><dd>{{ claim.riskScore }}/100</dd></div>
        </dl>
        <div class="pt-3 border-t border-border">
          <h3 class="mb-3 text-sm font-semibold">Event Timeline</h3>
          <ClaimTimeline :events="timeline" />
        </div>
      </section>
      <aside>
        <DecisionPanel :claim-id="claim.id" :member-name="claim.memberName" :amount="claim.amount" @decide="onDecide" @cancel="router.back()" />
      </aside>
    </div>

    <div v-if="toast" role="status" class="fixed bottom-4 right-4 rounded bg-base px-4 py-2 text-sm text-white shadow-lg">{{ toast }}</div>
  </div>
</template>
