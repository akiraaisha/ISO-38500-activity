<script setup lang="ts">
import DataTable from './DataTable.vue'

defineProps<{
  patients: { id: string; name: string; nhisId: string; plan: string; lastVisit: string; status: string }[]
  loading?: boolean
}>()
</script>

<template>
  <div>
    <DataTable
      :items="patients"
      :loading="loading"
      :columns="[
        { key: 'id', label: 'ID', sortable: true },
        { key: 'name', label: 'Patient', sortable: true },
        { key: 'nhisId', label: 'NHIS ID' },
        { key: 'plan', label: 'Plan' },
        { key: 'lastVisit', label: 'Last Visit', sortable: true },
        { key: 'status', label: 'Status' },
      ]"
      status-key="status"
      @open="() => {}"
    />
    <p class="mt-2 text-xs text-muted">⚠ Synthetic mock data — no real PHI</p>
  </div>
</template>
