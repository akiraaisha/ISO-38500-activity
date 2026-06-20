<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { mockApi } from '../../mock/api'
import { findNode } from '../../mock/generators'
import type { TreeNode } from '../../types'
import OrgTree from '../../components/OrgTree.vue'

const tree = ref<TreeNode[]>([])
const loading = ref(true)
const selectedId = ref('')

const selectedNode = computed(() => selectedId.value ? findNode(tree.value, selectedId.value) : null)

onMounted(async () => {
  tree.value = await mockApi.getOrgTree()
  loading.value = false
  selectedId.value = 'org-doh'
})

function breadcrumb(node: TreeNode | null): string[] {
  if (!node) return []
  const path: string[] = []
  let current: TreeNode | null = node
  while (current) {
    path.unshift(current.name)
    current = current.parentId ? findNode(tree.value, current.parentId) : null
  }
  return path
}
</script>

<template>
  <div class="space-y-4">
    <div>
      <h1 class="text-xl font-bold text-base">Organizational Structure</h1>
      <p class="text-sm text-muted">Department → Regions → Branches with user/role mapping</p>
    </div>

    <div v-if="loading" class="h-40 animate-pulse rounded-xl bg-slate-100" />

    <div v-else class="grid gap-4 lg:grid-cols-2">
      <!-- Tree -->
      <div class="rounded-xl border border-border bg-surface p-4 shadow-sm">
        <h3 class="mb-3 text-sm font-semibold text-base">Organization Tree</h3>
        <OrgTree :nodes="tree" :selected-id="selectedId" @select="selectedId = $event" />
      </div>

      <!-- Node Detail -->
      <div class="rounded-xl border border-border bg-surface p-5 shadow-sm">
        <template v-if="selectedNode">
          <!-- Breadcrumb -->
          <nav aria-label="Breadcrumb" class="mb-3">
            <ol class="flex flex-wrap items-center gap-1 text-xs text-muted">
              <li v-for="(crumb, i) in breadcrumb(selectedNode)" :key="i" class="flex items-center gap-1">
                <span v-if="i > 0" aria-hidden="true">/</span>
                <span :class="i === breadcrumb(selectedNode).length - 1 ? 'font-medium text-base' : ''">{{ crumb }}</span>
              </li>
            </ol>
          </nav>

          <h3 class="text-sm font-semibold text-base">{{ selectedNode.name }}</h3>
          <dl class="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div class="rounded-lg bg-slate-50 p-3">
              <dt class="text-xs text-muted">Users</dt>
              <dd class="mt-1 text-lg font-semibold text-base">{{ selectedNode.userCount || 0 }}</dd>
            </div>
            <div class="rounded-lg bg-slate-50 p-3">
              <dt class="text-xs text-muted">Roles</dt>
              <dd class="mt-1 text-lg font-semibold text-base">{{ selectedNode.roleCount }}</dd>
            </div>
            <div class="rounded-lg bg-slate-50 p-3">
              <dt class="text-xs text-muted">Node ID</dt>
              <dd class="mt-1 font-mono text-xs text-slate-600">{{ selectedNode.id }}</dd>
            </div>
            <div class="rounded-lg bg-slate-50 p-3">
              <dt class="text-xs text-muted">Type</dt>
              <dd class="mt-1 text-sm text-slate-600">
                {{ selectedNode.children?.length ? 'Branch node' : 'Leaf node' }}
              </dd>
            </div>
          </dl>

          <!-- Child nodes -->
          <div v-if="selectedNode.children?.length" class="mt-4">
            <h4 class="mb-2 text-xs font-semibold uppercase text-muted">Child nodes ({{ selectedNode.children.length }})</h4>
            <ul class="space-y-1">
              <li v-for="child in selectedNode.children" :key="child.id">
                <button
                  class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition hover:bg-accent-soft"
                  @click="selectedId = child.id"
                >
                  <span class="font-medium text-slate-700">{{ child.name }}</span>
                  <span class="text-xs text-muted">{{ child.userCount || 0 }} users</span>
                </button>
              </li>
            </ul>
          </div>

          <div class="mt-4 flex gap-2">
            <button class="rounded-lg border border-border px-3 py-1.5 text-sm transition hover:bg-slate-50">View users</button>
            <button class="rounded-lg border border-border px-3 py-1.5 text-sm transition hover:bg-slate-50">View roles</button>
          </div>
        </template>
        <div v-else class="py-8 text-center text-sm text-muted">Select a node from the tree</div>
      </div>
    </div>
  </div>
</template>
