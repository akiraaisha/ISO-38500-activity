<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import EnrollmentWizard from '../../components/EnrollmentWizard.vue'

const router = useRouter()
const toast = ref('')

function onComplete(_data: any) {
  toast.value = 'Enrollment submitted (mock) — ID: ENR-' + Date.now()
  setTimeout(() => router.push('/members'), 2000)
}
</script>

<template>
  <div class="max-w-2xl">
    <h1 class="mb-4 text-xl font-bold text-base">Member Enrollment</h1>
    <EnrollmentWizard :total-steps="5" @complete="onComplete" @cancel="router.back()" />
    <div v-if="toast" role="status" class="fixed bottom-4 right-4 rounded bg-success px-4 py-2 text-sm text-white shadow-lg">{{ toast }}</div>
  </div>
</template>
