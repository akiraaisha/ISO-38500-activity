<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { mockApi } from '../../mock/api'
import type { Member } from '../../types'
import DataTable from '../../components/DataTable.vue'

const router = useRouter()
const items = ref<Member[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(true)

onMounted(async () => {
  const res = await mockApi.getMembers({ page: 1, size: 20 })
  items.value = res.items; total.value = res.total; loading.value = false
})
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-xl font-bold text-base">Member Directory</h1>
    <DataTable
      :items="items" :loading="loading" :page="page" :page-size="20" :total="total"
      :columns="[
        { key: 'id', label: 'ID', sortable: true },
        { key: 'name', label: 'Name', sortable: true },
        { key: 'nhisId', label: 'NHIS ID' },
        { key: 'plan', label: 'Plan' },
        { key: 'coverageStatus', label: 'Coverage', sortable: true },
        { key: 'active', label: 'Active' },
      ]"
      status-key="coverageStatus"
      @open="router.push(`/members/${$event}`)" @page="page = $event"
    />
  </div>
</template>
