<script setup lang="ts">
import type { Provider } from '../types'
defineProps<{ provider: Provider }>()
</script>

<template>
  <div class="rounded-lg border border-border bg-surface p-4 shadow-sm" role="article" :aria-label="`Provider ${provider.name}`">
    <div class="flex items-start justify-between">
      <div>
        <p class="text-xs uppercase text-muted">Provider</p>
        <h3 class="text-lg font-semibold text-base">{{ provider.name }}</h3>
        <p class="text-xs text-muted">{{ provider.accreditationNo }}</p>
      </div>
      <span class="rounded-full px-2 py-0.5 text-xs"
        :class="provider.status === 'Accredited' ? 'bg-success-soft text-success' : provider.status === 'Pending' ? 'bg-warn-soft text-warn' : 'bg-danger-soft text-danger'">
        {{ provider.status }}
      </span>
    </div>
    <div class="mt-2 flex flex-wrap gap-1">
      <span v-for="s in provider.specialties" :key="s" class="rounded bg-slate-100 px-2 py-0.5 text-xs text-muted">{{ s }}</span>
    </div>
    <dl class="mt-3 grid grid-cols-2 gap-2 text-sm">
      <div><dt class="text-muted">Claims</dt><dd class="font-medium">{{ provider.claimVolume.toLocaleString() }}</dd></div>
      <div><dt class="text-muted">Patients</dt><dd class="font-medium">{{ provider.patientCount.toLocaleString() }}</dd></div>
      <div><dt class="text-muted">Denial Rate</dt><dd class="font-medium">{{ provider.denialRate }}%</dd></div>
      <div><dt class="text-muted">Avg TAT</dt><dd class="font-medium">{{ provider.avgTat }}d</dd></div>
    </dl>
  </div>
</template>
