<script setup lang="ts">
import { ref } from 'vue'
import type { Member } from '../types'

const props = defineProps<{ member: Member }>()
const showId = ref(false)
</script>

<template>
  <div class="rounded-lg border border-border bg-surface p-4 shadow-sm" role="article" :aria-label="`Member ${member.name}`">
    <div class="flex items-start justify-between">
      <div>
        <p class="text-xs uppercase text-muted">Member</p>
        <h3 class="text-lg font-semibold text-base">{{ member.name }}</h3>
      </div>
      <span class="rounded-full px-2 py-0.5 text-xs" :class="member.coverageStatus === 'Active' ? 'bg-success-soft text-success' : 'bg-warn-soft text-warn'">{{ member.coverageStatus }}</span>
    </div>
    <dl class="mt-3 space-y-1 text-sm">
      <div class="flex justify-between"><dt class="text-muted">Plan</dt><dd>{{ member.plan }}</dd></div>
      <div class="flex justify-between"><dt class="text-muted">Valid Until</dt><dd>{{ member.validUntil }}</dd></div>
      <div class="flex justify-between"><dt class="text-muted">Dependents</dt><dd>{{ member.dependentCount }}</dd></div>
      <div class="flex justify-between">
        <dt class="text-muted">NHIS ID</dt>
        <dd class="flex items-center gap-1">
          <span class="font-mono">{{ showId ? member.nhisId : '••••••' }}</span>
          <button class="text-xs text-accent" :aria-expanded="showId" @click="showId = !showId">{{ showId ? 'Hide' : 'Show' }}</button>
        </dd>
      </div>
    </dl>
    <p class="mt-2 text-xs text-muted">⚠ Synthetic mock data — no real PHI</p>
  </div>
</template>
