<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { mockApi } from '../../mock/api'
import type { ApprovalItem } from '../../types'
import ChartPanel from '../../components/ChartPanel.vue'
import StatusBadge from '../../components/StatusBadge.vue'
import { useAuth } from '../../composables/useAuth'

const { hasRole } = useAuth()
const isSupervisor = computed(() => hasRole(['role-supervisor', 'role-admin']))

const approvals = ref<ApprovalItem[]>([])
const loading = ref(true)
const selection = ref<string[]>([])
const deciding = ref<string>('')
const toast = ref('')
const queue = ref<'mine' | 'team'>('mine')

// Deny/Return modal
const showReasonModal = ref(false)
const reasonDecision = ref<'deny' | 'return'>('deny')
const reasonComment = ref('')
const reasonTargetId = ref('')

const REASON_CODES = [
  { value: 'not_covered', label: 'Service not covered' },
  { value: 'eligibility', label: 'Member ineligible on service date' },
  { value: 'documentation', label: 'Insufficient documentation' },
  { value: 'duplicate', label: 'Duplicate claim' },
  { value: 'high_value', label: 'High-value claim — supervisor co-sign required' },
]

async function fetchApprovals() {
  loading.value = true
  const res = await mockApi.getPendingApprovals({ queue: queue.value, page: 1, size: 50 })
  approvals.value = res.items
  loading.value = false
}

onMounted(fetchApprovals)

function toggleSelect(id: string) {
  const i = selection.value.indexOf(id)
  if (i >= 0) selection.value.splice(i, 1)
  else selection.value.push(id)
}

function toggleAll() {
  if (selection.value.length === approvals.value.length) selection.value = []
  else selection.value = approvals.value.map(a => a.id)
}

function clearSelection() { selection.value = [] }

async function decide(id: string, decision: 'approve' | 'deny' | 'return') {
  if (decision === 'approve') {
    deciding.value = id
    await mockApi.decideApproval(id, 'approve', 'Approved per policy.')
    toast.value = `Approved ${approvals.value.find(a => a.id === id)?.claimId}`
    setTimeout(() => toast.value = '', 3000)
    await fetchApprovals()
    deciding.value = ''
  } else {
    reasonDecision.value = decision
    reasonTargetId.value = id
    reasonComment.value = ''
    showReasonModal.value = true
  }
}

async function submitReason() {
  const id = reasonTargetId.value
  deciding.value = id
  await mockApi.decideApproval(id, reasonDecision.value, reasonComment.value)
  const label = reasonDecision.value === 'deny' ? 'Denied' : 'Returned'
  toast.value = `${label} ${approvals.value.find(a => a.id === id)?.claimId}`
  setTimeout(() => toast.value = '', 3000)
  showReasonModal.value = false
  await fetchApprovals()
  deciding.value = ''
}

async function batchApprove() {
  if (!confirm(`Batch approve ${selection.value.length} items?`)) return
  const ids = [...selection.value]
  await mockApi.batchApproveApprovals(ids)
  toast.value = `Batch approved ${ids.length} items — audit entries created`
  setTimeout(() => toast.value = '', 4000)
  clearSelection()
  await fetchApprovals()
}

function slaState(a: ApprovalItem): 'ok' | 'warn' | 'breach' {
  if (a.ageDays > a.slaDays * 1.5) return 'breach'
  if (a.ageDays > a.slaDays) return 'warn'
  return 'ok'
}

function riskLabel(score: number): string {
  if (score >= 0.7) return 'High'
  if (score >= 0.4) return 'Med'
  return 'Low'
}

// Charts
const throughputOption = computed(() => {
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i)); return d.toISOString().slice(5, 10)
  })
  return {
    title: { text: 'Approval Throughput (14d)', left: 'center', top: 6,
      textStyle: { fontSize: 13, fontWeight: 600, color: '#0F172A', fontFamily: 'Work Sans' } },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(15,23,42,0.94)', borderColor: 'rgba(15,23,42,0.94)', borderWidth: 1, borderRadius: 8,
      textStyle: { color: '#F8FAFC', fontSize: 12, fontFamily: 'Work Sans' } },
    legend: { top: 32, textStyle: { fontSize: 11, color: '#475569', fontFamily: 'Work Sans' }, icon: 'roundRect' },
    grid: { left: 48, right: 24, top: 72, bottom: 44, containLabel: true },
    xAxis: { type: 'category', data: days, axisLine: { lineStyle: { color: '#CBD5E1' } },
      axisLabel: { fontSize: 10, color: '#64748B', fontFamily: 'Work Sans' }, axisTick: { show: false } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      axisLabel: { fontSize: 11, color: '#64748B', fontFamily: 'Work Sans' } },
    series: [
      { name: 'Approved', type: 'bar', stack: 'a', itemStyle: { color: '#16A34A' },
        data: [8,12,10,14,11,9,13,15,12,10,14,16,11,13] },
      { name: 'Denied', type: 'bar', stack: 'a', itemStyle: { color: '#DC2626' },
        data: [2,3,1,4,2,3,2,3,1,2,3,2,2,3] },
      { name: 'Returned', type: 'bar', stack: 'a', itemStyle: { color: '#94A3B8', borderRadius: [6,6,0,0] },
        data: [1,2,1,1,2,1,1,2,1,1,2,1,1,1] },
    ],
  }
})

const officerOption = computed(() => ({
  title: { text: 'Avg Decision Time by Officer', left: 'center', top: 6,
    textStyle: { fontSize: 13, fontWeight: 600, color: '#0F172A', fontFamily: 'Work Sans' } },
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  grid: { left: 120, right: 24, top: 56, bottom: 32 },
  xAxis: { type: 'value', name: 'days', splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } } },
  yAxis: { type: 'category', data: ['officer.a@mock','officer.b@mock','officer.c@mock','supervisor@mock'],
    axisLabel: { fontSize: 11, color: '#475569', fontFamily: 'Work Sans' } },
  series: [{
    type: 'bar', data: [2.8, 3.2, 4.1, 1.9], barWidth: '52%',
    itemStyle: { borderRadius: [0, 6, 6, 0], color: '#1F6FEB' },
    markLine: { silent: true, symbol: 'none',
      data: [{ xAxis: 3, lineStyle: { color: '#16A34A', type: 'dashed', width: 1.5 },
        label: { formatter: 'SLA 3d', position: 'end', fontSize: 10, color: '#16A34A', fontFamily: 'Work Sans' } }] },
  }],
}))
</script>

<template>
  <div class="space-y-4">
    <div>
      <h1 class="text-xl font-bold text-base">Approval Workflow</h1>
      <p class="text-sm text-muted">Pending approvals for your queue — approve, deny, or return with audit trail</p>
    </div>

    <!-- Queue toggle -->
    <div class="flex gap-2">
      <button
        v-for="q in [{ id: 'mine', label: 'My queue' }, { id: 'team', label: 'Team queue' }]"
        :key="q.id"
        class="rounded-lg px-4 py-2 text-sm font-medium transition"
        :class="queue === q.id ? 'bg-accent text-white' : 'border border-border bg-surface text-slate-700 hover:bg-slate-50'"
        @click="queue = q.id as 'mine' | 'team'; fetchApprovals()"
      >
        {{ q.label }}
        <span v-if="queue === q.id" class="ml-1">({{ approvals.length }})</span>
      </button>
    </div>

    <!-- Charts -->
    <div class="grid gap-3 lg:grid-cols-2">
      <ChartPanel title="Approval Throughput" :option="throughputOption" :height="320" />
      <ChartPanel title="Decision Time by Officer" :option="officerOption" :height="320" />
    </div>

    <!-- Approval queue -->
    <div class="rounded-xl border border-border bg-surface shadow-sm">
      <div class="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 class="text-sm font-semibold text-base">Pending Approvals</h3>
        <label class="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" :checked="selection.length === approvals.length && approvals.length > 0"
            :aria-label="'Select all'" @change="toggleAll" />
          Select all
        </label>
      </div>

      <div v-if="loading" class="space-y-2 p-4">
        <div v-for="i in 5" :key="i" class="h-16 animate-pulse rounded-lg bg-slate-100" />
      </div>

      <div v-else-if="approvals.length === 0" class="p-8 text-center text-sm text-muted">
        No pending approvals in this queue.
      </div>

      <div v-else class="divide-y divide-border">
        <div v-for="a in approvals" :key="a.id"
          class="flex flex-wrap items-center gap-3 p-4 transition hover:bg-slate-50"
          :class="selection.includes(a.id) ? 'bg-accent-soft' : ''">
          <input type="checkbox" :checked="selection.includes(a.id)" :aria-label="`Select ${a.claimId}`"
            @change="toggleSelect(a.id)" class="h-4 w-4 rounded border-slate-300 accent-accent" />

          <!-- Claim info -->
          <div class="min-w-[140px] flex-1">
            <p class="text-sm font-semibold text-base">{{ a.claimId }}</p>
            <p class="text-xs text-muted">{{ a.memberName }}</p>
          </div>

          <!-- Amount -->
          <div class="text-right">
            <p class="text-sm font-medium tabular-nums text-slate-800">₱{{ a.amount.toLocaleString() }}</p>
            <p class="text-xs text-muted">Risk: {{ riskLabel(a.riskScore) }}</p>
          </div>

          <!-- Age/SLA -->
          <div class="text-right">
            <p class="text-sm" :class="{
              'text-danger': slaState(a) === 'breach',
              'text-warn': slaState(a) === 'warn',
              'text-slate-600': slaState(a) === 'ok'
            }">
              {{ a.ageDays }}d / SLA {{ a.slaDays }}d
            </p>
            <p class="text-xs text-muted">{{ new Date(a.submittedAt).toLocaleDateString() }}</p>
          </div>

          <StatusBadge v-if="a.reasonEligible.includes('high_value')" status="Pending" />

          <!-- Actions -->
          <div class="flex gap-2">
            <button
              :disabled="deciding === a.id"
              class="rounded-lg bg-success px-3 py-1.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
              :aria-label="`Approve ${a.claimId}`"
              @click="decide(a.id, 'approve')"
            >
              {{ deciding === a.id ? '…' : 'Approve' }}
            </button>
            <button
              :disabled="deciding === a.id"
              class="rounded-lg bg-danger px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
              :aria-label="`Deny ${a.claimId}`"
              @click="decide(a.id, 'deny')"
            >
              Deny
            </button>
            <button
              :disabled="deciding === a.id"
              class="rounded-lg border border-border px-3 py-1.5 text-sm transition hover:bg-slate-50 disabled:opacity-50"
              :aria-label="`Return ${a.claimId}`"
              @click="decide(a.id, 'return')"
            >
              Return
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Batch Approve Bar -->
    <div v-if="selection.length > 0"
      class="sticky bottom-0 z-20 flex items-center gap-3 rounded-xl border-t border-border bg-surface px-4 py-3 shadow-lg"
      role="toolbar" aria-label="Batch approval actions">
      <span class="text-sm font-medium text-base" aria-live="polite">{{ selection.length }} selected</span>
      <button v-if="isSupervisor"
        class="rounded-lg bg-success px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
        @click="batchApprove">
        Batch Approve
      </button>
      <button class="rounded-lg border border-border px-3 py-2 text-sm" @click="clearSelection">Clear</button>
    </div>

    <!-- Reason Modal -->
    <Teleport to="body">
      <div v-if="showReasonModal" class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog" aria-modal="true" aria-labelledby="reason-title"
        @keydown.esc="showReasonModal = false" tabindex="-1">
        <div class="absolute inset-0 bg-base/40" @click="showReasonModal = false" aria-hidden="true" />
        <div class="relative w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
          <header class="mb-4">
            <h2 id="reason-title" class="text-sm font-semibold text-base">
              {{ reasonDecision === 'deny' ? 'Deny' : 'Return' }} — {{ approvals.find(a => a.id === reasonTargetId)?.claimId }}
            </h2>
          </header>
          <div class="space-y-3">
            <label v-if="reasonDecision === 'deny'" class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Reason code</span>
              <select v-model="reasonComment"
                class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                <option v-for="r in REASON_CODES" :key="r.value" :value="r.label">{{ r.label }}</option>
              </select>
            </label>
            <label class="block text-sm">
              <span class="mb-1 block font-medium text-slate-700">Comment</span>
              <textarea v-model="reasonComment" rows="3"
                class="block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                :placeholder="reasonDecision === 'deny' ? 'Reason for denial…' : 'Reason for return…'"></textarea>
            </label>
          </div>
          <footer class="mt-6 flex justify-end gap-2">
            <button class="rounded-lg border border-border px-4 py-2 text-sm" @click="showReasonModal = false">Cancel</button>
            <button
              class="rounded-lg px-4 py-2 text-sm font-medium text-white"
              :class="reasonDecision === 'deny' ? 'bg-danger' : 'bg-accent'"
              @click="submitReason">
              {{ reasonDecision === 'deny' ? 'Deny' : 'Return' }}
            </button>
          </footer>
        </div>
      </div>
    </Teleport>

    <!-- Toast -->
    <div v-if="toast" role="status"
      class="fixed bottom-4 right-4 rounded-lg bg-base px-4 py-2 text-sm text-white shadow-lg">
      {{ toast }}
    </div>
  </div>
</template>
