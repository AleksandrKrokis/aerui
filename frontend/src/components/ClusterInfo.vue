<script setup lang="ts">
defineProps<{
  info: any;
  stats: any;
  loading: boolean;
}>();

function formatNumber(num: number | string): string {
  const n = typeof num === 'string' ? parseInt(num, 10) : num;
  return n.toLocaleString();
}
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div class="bg-white shadow-sm rounded-lg border border-gray-200">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">Cluster Nodes</h3>
      </div>
      <div class="px-6 py-4">
        <div v-if="loading" class="text-center text-gray-500">
          Loading...
        </div>
        <div v-else-if="!info" class="text-center text-gray-500">
          No data available
        </div>
        <div v-else class="space-y-4">
          <div
            v-for="(node, index) in info.nodes"
            :key="index"
            class="p-4 bg-gray-50 rounded-md"
          >
            <div class="font-medium text-gray-900">{{ node.host }}</div>
            <div class="text-sm text-gray-500 mt-1">Build: {{ node.build }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white shadow-sm rounded-lg border border-gray-200">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-medium text-gray-900">Cluster Statistics</h3>
      </div>
      <div class="px-6 py-4">
        <div v-if="loading" class="text-center text-gray-500">
          Loading...
        </div>
        <div v-else-if="!stats || !stats.nodes || stats.nodes.length === 0" class="text-center text-gray-500">
          No data available
        </div>
        <div v-else class="space-y-4">
          <div
            v-for="(node, index) in stats.nodes"
            :key="index"
            class="p-4 bg-gray-50 rounded-md"
          >
            <div class="font-medium text-gray-900 mb-2">{{ node.host }}</div>
            <div class="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-gray-600">Objects:</span>
                <span class="ml-2 font-medium">{{ formatNumber(node.stats.objects || 0) }}</span>
              </div>
              <div>
                <span class="text-gray-600">Uptime:</span>
                <span class="ml-2 font-medium">{{ Math.floor((node.stats.uptime || 0) / 3600) }}h</span>
              </div>
              <div>
                <span class="text-gray-600">Free Memory:</span>
                <span class="ml-2 font-medium">{{ Math.floor((node.stats.free_pct_memory || 0)) }}%</span>
              </div>
              <div>
                <span class="text-gray-600">Free Disk:</span>
                <span class="ml-2 font-medium">{{ Math.floor((node.stats.free_pct_disk || 0)) }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
