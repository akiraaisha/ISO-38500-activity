<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { Provider } from '../../types'
import DataTable from '../../components/DataTable.vue'

const router = useRouter()
const items = ref<Provider[]>([])
const total = ref(0)
const loading = ref(true)

onMounted(async () => {
  const res = await mockApi.getProviders({ page: 1, size: 20 })
  items.value = res.items; total.value = res.total; loading.value = false
})
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-xl font-bold text-base">Provider Directory</h1>
    <DataTable
      :items="items" :loading="loading" :total="total" :page-size="20"
      :columns="[
        { key: 'id', label: 'ID', sortable: true },
        { key: 'name', label: 'Provider', sortable: true },
        { key: 'accreditationNo', label: 'Accred. No.' },
        { key: 'status', label: 'Status', sortable: true },
        { key: 'claimVolume', label: 'Claims', align: 'right' },
        { key: 'denialRate', label: 'Denial %', align: 'right' },
      ]"
      status-key="status"
      @open="router.push(`/providers/${$event}`)"
    />
  </div>
</template>
