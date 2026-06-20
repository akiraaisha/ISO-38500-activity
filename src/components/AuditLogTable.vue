<script setup lang="ts">
import DataTable from './DataTable.vue'

defineProps<{
  events: any[]
  loading?: boolean
  page?: number
  pageSize?: number
  total?: number
}>()
const emit = defineEmits<{
  (e: 'open', id: string): void
  (e: 'page', p: number): void
  (e: 'sort', key: string): void
}>()
</script>

<template>
  <DataTable
    :items="events"
    :loading="loading"
    :page="page"
    :page-size="pageSize"
    :total="total"
    :columns="[
      { key: 'id', label: 'Event ID', sortable: true },
      { key: 'timestamp', label: 'Timestamp', sortable: true },
      { key: 'actor', label: 'Actor', sortable: true },
      { key: 'action', label: 'Action', sortable: true },
      { key: 'target', label: 'Target' },
    ]"
    @open="emit('open', $event)"
    @page="emit('page', $event)"
    @sort="emit('sort', $event)"
  />
</template>
